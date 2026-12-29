
import { useState } from "react";
import {
  ArrowRight,
  LockKeyhole,
  Eye,
  EyeOff,
  CheckCircle2
} from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import AuthLayout from "./AuthLayout.jsx";

const API_URL = import.meta.env.VITE_API_URL;

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();

    setError("");

    if (!token) {
      setError("Reset link is invalid or missing.");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        `${API_URL}/auth/reset-password`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            token,
            newPassword: password
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Unable to reset password.");
        return;
      }

      setSuccess(true);

    } catch (error) {
      console.error("Reset password error:", error);
      setError("Unable to connect to the server. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout>
      <div className="auth-heading">
        <span className="auth-kicker">ACCOUNT SECURITY</span>

        <h2>Create a new password</h2>

        <p>
          Choose a strong password to secure your
          SHNOOR workspace.
        </p>
      </div>

      {success ? (
        <div className="auth-form">
          <div className="auth-success" role="status">
            <CheckCircle2 size={19} />
            Your password has been reset successfully!
          </div>

          <button
            className="auth-submit"
            type="button"
            onClick={() => navigate("/login", { replace: true })}
          >
            Continue to sign in
            <ArrowRight size={17} />
          </button>
        </div>
      ) : (
        <form className="auth-form" onSubmit={submit}>
          {error && (
            <div className="auth-error" role="alert">
              {error}
            </div>
          )}

          <label className="auth-label">
            New password

            <span className="auth-input-wrap">
              <LockKeyhole size={17} />

              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter new password"
                autoComplete="new-password"
                minLength={8}
                required
                disabled={loading}
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(v => !v)}
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </span>
          </label>

          <label className="auth-label">
            Confirm new password

            <span className="auth-input-wrap">
              <LockKeyhole size={17} />

              <input
                type={showConfirmPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm new password"
                autoComplete="new-password"
                required
                disabled={loading}
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowConfirmPassword(v => !v)}
                aria-label="Toggle confirm password visibility"
              >
                {showConfirmPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </span>
          </label>

          <button
            className="auth-submit"
            type="submit"
            disabled={loading || !token}
          >
            {loading ? "Updating password..." : "Reset password"}
            {!loading && <ArrowRight size={17} />}
          </button>
        </form>
      )}

      {!success && (
        <p className="auth-switch">
          Remember your password?{" "}
          <Link to="/login">Sign in</Link>
        </p>
      )}

      <div className="auth-divider">
        SECURE PASSWORD RECOVERY
      </div>

      <div className="auth-secure-note">
        <LockKeyhole size={14} />
        Your password is securely encrypted.
      </div>
    </AuthLayout>
  );
}
