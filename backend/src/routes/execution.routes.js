
import { Router } from "express";

import { runCode } from "../controllers/execution.controller.js";
import { authenticateToken } from "../middleware/auth.middleware.js";

const router = Router();

// Protected Code Execution Route
router.post("/", authenticateToken, runCode);

export default router;
