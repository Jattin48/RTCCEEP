
import { executeCode } from "../services/execution.service.js";

// ==========================================
// Execute User Code
// ==========================================

export const runCode = async (req, res, next) => {
  try {
    const {
      language,
      code,
      input = ""
    } = req.body || {};

    // Validate Request
    if (!language || !code) {
      return res.status(400).json({
        success: false,
        message: "Language and code are required."
      });
    }

    if (!["javascript", "python"].includes(language)) {
      return res.status(400).json({
        success: false,
        message: "Unsupported programming language."
      });
    }

    // Execute Code
    const result = await executeCode({
      language,
      code,
      input
    });

    return res.status(200).json({
      success: true,
      message: "Code execution completed.",
      data: result
    });
  } catch (error) {
    next(error);
  }
};
