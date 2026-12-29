
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { pool } from "../config/db.js";
import { env } from "../config/env.js";
import crypto from "crypto";
import transporter from "../config/mailer.js";

// ==========================================
// REGISTER USER
// ==========================================

export async function register(req, res) {
  try {
    const { name, email, password } = req.body;

    // Validate input
    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required."
      });
    }

    if (name.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: "Full name must contain at least 2 characters."
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters."
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Check existing account
    const existingUser = await pool.query(
      "SELECT id FROM users WHERE email = $1",
      [normalizedEmail]
    );

    if (existingUser.rows.length > 0) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists."
      });
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 12);

    // Save user in PostgreSQL
    const result = await pool.query(
      `INSERT INTO users (full_name, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id, full_name, email, system_role, created_at`,
      [name.trim(), normalizedEmail, passwordHash]
    );

    const user = result.rows[0];

    // Generate JWT
    const token = jwt.sign(
      { userId: user.id, email: user.email },
      env.jwtSecret,
      { expiresIn: "1d" }
    );

    return res.status(201).json({
      success: true,
      message: "Account created successfully.",
      user,
      token
    });

  } catch (error) {
    console.error("Registration error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create account. Please try again."
    });
  }
}

// ==========================================
// LOGIN USER
// ==========================================

export async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email?.trim() || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required."
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const result = await pool.query(
      `SELECT id, full_name, email, password_hash, system_role, is_active
       FROM users
       WHERE email = $1`,
      [normalizedEmail]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: "Email or password is incorrect."
      });
    }

    const user = result.rows[0];

    const passwordMatches = await bcrypt.compare(
      password,
      user.password_hash
    );

    if (!passwordMatches) {
      return res.status(401).json({
        success: false,
        message: "Email or password is incorrect."
      });
    }

    if (!user.is_active) {
      return res.status(403).json({
        success: false,
        message: "Your account is inactive."
      });
    }

    const token = jwt.sign(
      {
        userId: user.id,
        email: user.email
      },
      env.jwtSecret,
      { expiresIn: "1d" }
    );

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      user: {
        id: user.id,
        full_name: user.full_name,
        email: user.email,
        system_role: user.system_role
      },
      token
    });

  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to login. Please try again."
    });
  }
}

// ==========================================
// GET CURRENT AUTHENTICATED USER
// ==========================================

export async function getMe(req, res) {
  try {
    const userId = req.user.userId;

    const result = await pool.query(
      `SELECT id, full_name, email, system_role, is_active
       FROM users
       WHERE id = $1`,
      [userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "User account not found."
      });
    }

    const user = result.rows[0];

    if (!user.is_active) {
      return res.status(403).json({
        success: false,
        message: "Your account is inactive."
      });
    }

    return res.status(200).json({
      success: true,
      message: "User authenticated successfully.",
      user: {
        id: user.id,
        full_name: user.full_name,
        email: user.email,
        system_role: user.system_role
      }
    });

  } catch (error) {
    console.error("Get current user error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch user information."
    });
  }
}


/* ==========================================
   FORGOT PASSWORD
========================================== */

export async function forgotPassword(req, res) {
  try {
    const { email } = req.body;

    if (!email?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Email is required."
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const result = await pool.query(
      `SELECT id, email, full_name
       FROM users
       WHERE email = $1 AND is_active = TRUE`,
      [normalizedEmail]
    );

    // Always return a generic response to prevent email enumeration.
    const genericResponse = {
      success: true,
      message: "If an account exists with this email, a reset link will be sent."
    };

    if (result.rows.length === 0) {
      return res.status(200).json(genericResponse);
    }

    const user = result.rows[0];

    // Generate a secure random token.
    const resetToken = crypto.randomBytes(32).toString("hex");

    // Store only the SHA-256 hash in the database.
    const tokenHash = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    // Invalidate previous unused reset tokens.
    await pool.query(
      `DELETE FROM password_reset_tokens
       WHERE user_id = $1`,
      [user.id]
    );

    // Save token with a 15-minute expiry.
    await pool.query(
      `INSERT INTO password_reset_tokens
       (user_id, token_hash, expires_at)
       VALUES ($1, $2, NOW() + INTERVAL '15 minutes')`,
      [user.id, tokenHash]
    );

    const resetUrl =
      `${env.clientUrl}/reset-password?token=${resetToken}`;

    try {
      await transporter.sendMail({
        from: env.emailFrom,
        to: user.email,
        subject: "Reset Your SHNOOR Password",
        text: `Hello ${user.full_name},

We received a request to reset your SHNOOR password.

Open this link to set a new password:
${resetUrl}

This link expires in 15 minutes.

If you did not request this, please ignore this email.`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 550px; margin: auto; padding: 25px;">
            <h2>SHNOOR Password Reset</h2>
            <p>Hello ${user.full_name},</p>
            <p>We received a request to reset your password.</p>
            <p>
              <a href="${resetUrl}"
                 style="display:inline-block;padding:12px 22px;background:#6366f1;color:white;text-decoration:none;border-radius:6px;">
                Reset Password
              </a>
            </p>
            <p>This link expires in 15 minutes.</p>
            <p>If you did not request this, please ignore this email.</p>
          </div>
        `
      });
    } catch (emailError) {
      // Remove the unused token if email delivery fails.
      await pool.query(
        `DELETE FROM password_reset_tokens
         WHERE token_hash = $1`,
        [tokenHash]
      );

      throw emailError;
    }

    return res.status(200).json(genericResponse);

  } catch (error) {
    console.error("Forgot password error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to process your request. Please try again."
    });
  }
}


/* ==========================================
   RESET PASSWORD
========================================== */

export async function resetPassword(req, res) {
  const { token, newPassword } = req.body;

  if (!token || !newPassword) {
    return res.status(400).json({
      success: false,
      message: "Reset token and new password are required."
    });
  }

  if (!/^[a-f0-9]{64}$/i.test(token)) {
    return res.status(400).json({
      success: false,
      message: "Invalid or expired reset token."
    });
  }

  if (newPassword.length < 8) {
    return res.status(400).json({
      success: false,
      message: "Password must be at least 8 characters."
    });
  }

  const tokenHash = crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Lock the token row to prevent simultaneous reuse.
    const tokenResult = await client.query(
      `SELECT id, user_id
       FROM password_reset_tokens
       WHERE token_hash = $1
         AND expires_at > NOW()
         AND used_at IS NULL
       FOR UPDATE`,
      [tokenHash]
    );

    if (tokenResult.rows.length === 0) {
      await client.query("ROLLBACK");

      return res.status(400).json({
        success: false,
        message: "Invalid or expired reset token."
      });
    }

    const resetRecord = tokenResult.rows[0];

    const passwordHash = await bcrypt.hash(newPassword, 12);

    await client.query(
      `UPDATE users
       SET password_hash = $1
       WHERE id = $2`,
      [passwordHash, resetRecord.user_id]
    );

    // Mark token as used.
    await client.query(
      `UPDATE password_reset_tokens
       SET used_at = NOW()
       WHERE id = $1`,
      [resetRecord.id]
    );

    // Invalidate all other reset tokens for this user.
    await client.query(
      `DELETE FROM password_reset_tokens
       WHERE user_id = $1 AND id != $2`,
      [resetRecord.user_id, resetRecord.id]
    );

    await client.query("COMMIT");

    return res.status(200).json({
      success: true,
      message: "Password reset successful. Please login with your new password."
    });

  } catch (error) {
    await client.query("ROLLBACK");

    console.error("Reset password error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to reset password. Please try again."
    });

  } finally {
    client.release();
  }
}
