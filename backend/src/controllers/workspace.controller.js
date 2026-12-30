import { pool } from "../config/db.js";

export async function createDefaultWorkspace(req, res) {
  const userId = req.user.userId;

  try {
    // Check whether the user already has a workspace.
    const existingWorkspace = await pool.query(
      `SELECT id, name, description, owner_id
       FROM workspaces
       WHERE owner_id = $1
       ORDER BY created_at ASC
       LIMIT 1`,
      [userId]
    );

    if (existingWorkspace.rows.length > 0) {
      return res.status(200).json({
        success: true,
        message: "Workspace already exists.",
        workspace: existingWorkspace.rows[0]
      });
    }

    // Create a default workspace.
    const result = await pool.query(
      `INSERT INTO workspaces (name, description, owner_id)
       VALUES ($1, $2, $3)
       RETURNING id, name, description, owner_id, created_at`,
      [
        "My Workspace",
        "Personal workspace",
        userId
      ]
    );

    return res.status(201).json({
      success: true,
      message: "Default workspace created successfully.",
      workspace: result.rows[0]
    });

  } catch (error) {
    console.error("Create workspace error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create workspace."
    });
  }
}
