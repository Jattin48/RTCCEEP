import { Router } from "express";

import {
  createDefaultWorkspace
} from "../controllers/workspace.controller.js";

import {
  authenticateToken
} from "../middleware/auth.middleware.js";

const router = Router();

// Protected Workspace Creation Route
router.post("/", authenticateToken, createDefaultWorkspace);

export default router;
