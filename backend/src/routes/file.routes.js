import { Router } from "express";

import {
  saveFile,
  getWorkspaceFiles
} from "../controllers/file.controller.js";

import { authenticateToken } from "../middleware/auth.middleware.js";

const router = Router();

// SAVE CODE FILE
router.post("/", authenticateToken, saveFile);

// GET WORKSPACE FILES
router.get("/workspace/:workspaceId", authenticateToken, getWorkspaceFiles);

export default router;
