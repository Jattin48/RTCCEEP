
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

export function authenticateToken(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    // Check whether authorization header exists
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Authentication token is required."
      });
    }

    // Extract JWT token
    const token = authHeader.split(" ")[1];

    // Verify token
    const decoded = jwt.verify(token, env.jwtSecret);

    // Attach authenticated user to request
    req.user = decoded;

    next();
  } catch (error) {
    console.error("JWT Verification Error:", error.name, error.message);

    return res.status(401).json({
      success: false,
      message: "Invalid or expired authentication token."
    });
  }
}
