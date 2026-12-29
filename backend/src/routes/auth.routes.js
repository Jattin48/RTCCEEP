
import { Router } from "express";

import {
  register,
  login,
  getMe,
  forgotPassword,
  resetPassword
} from "../controllers/auth.controller.js";

import { authenticateToken } from "../middleware/auth.middleware.js";

const router = Router();

// Registration and Login
router.post("/register", register);
router.post("/login", login);

// Current authenticated user
router.get("/me", authenticateToken, getMe);

// Password Reset
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);

export default router;
