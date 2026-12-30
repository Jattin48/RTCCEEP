import { pool } from "../config/db.js";

// SAVE CODE FILE

export async function saveFile(req, res) {
  const userId = req.user.userId;
  const { workspaceId, name, filePath, language, content } = req.body;

  if (!workspaceId || !name?.trim() || !filePath?.trim() || !language?.trim()) {
    return res.status(400).json({
      success: false,
      message: "Workspace, file name, file path and language are required."
    });
  }

  if (typeof content !== "string") {
    return res.status(400).json({
      success: false,
      message: "File content must be a string."
    });
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Verify workspace ownership or membership.
    const workspaceResult = await client.query(
      `SELECT w.id
       FROM workspaces w
       LEFT JOIN workspace_members wm
         ON wm.workspace_id = w.id
        AND wm.user_id = $1
       WHERE w.id = $2
         AND (w.owner_id = $1 OR wm.user_id = $1)
       FOR UPDATE OF w`,
      [userId, workspaceId]
    );

    if (workspaceResult.rows.length === 0) {
      await client.query("ROLLBACK");

      return res.status(403).json({
        success: false,
        message: "You do not have access to this workspace."
      });
    }

    // Check whether the file already exists.
    const existingFile = await client.query(
      `SELECT id, created_by
       FROM files
       WHERE workspace_id = $1 AND file_path = $2
       FOR UPDATE`,
      [workspaceId, filePath.trim()]
    );

    let file;

    if (existingFile.rows.length > 0) {
      file = existingFile.rows[0];

      // Update existing file.
      const updateResult = await client.query(
        `UPDATE files
         SET name = $1,
             language = $2,
             content = $3,
             updated_at = NOW()
         WHERE id = $4
         RETURNING id, workspace_id, name, file_path,
                   language, content, updated_at`,
        [name.trim(), language.trim(), content, file.id]
      );

      file = updateResult.rows[0];

    } else {
      // Create new file.
      const insertResult = await client.query(
        `INSERT INTO files
         (workspace_id, created_by, name, file_path, language, content)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING id, workspace_id, name, file_path,
                   language, content, created_at, updated_at`,
        [
          workspaceId,
          userId,
          name.trim(),
          filePath.trim(),
          language.trim(),
          content
        ]
      );

      file = insertResult.rows[0];
    }

    // Generate the next version number.
    const versionResult = await client.query(
      `SELECT COALESCE(MAX(version_number), 0) + 1 AS next_version
       FROM file_versions
       WHERE file_id = $1`,
      [file.id]
    );

    const nextVersion = versionResult.rows[0].next_version;

    // Store file version.
    await client.query(
      `INSERT INTO file_versions
       (file_id, saved_by, version_number, content, change_note)
       VALUES ($1, $2, $3, $4, $5)`,
      [
        file.id,
        userId,
        nextVersion,
        content,
        "Code editor save"
      ]
    );

    await client.query("COMMIT");

    return res.status(200).json({
      success: true,
      message: "File saved successfully.",
      file,
      version: nextVersion
    });

  } catch (error) {
    await client.query("ROLLBACK");

    console.error("Save file error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to save file."
    });

  } finally {
    client.release();
  }
}

// GET ALL FILES FROM WORKSPACE

export async function getWorkspaceFiles(req, res) {
  const userId = req.user.userId;
  const { workspaceId } = req.params;

  if (!workspaceId) {
    return res.status(400).json({
      success: false,
      message: "Workspace ID is required."
    });
  }

  try {
    // Verify workspace ownership or membership.
    const workspaceResult = await pool.query(
      `SELECT w.id
       FROM workspaces w
       LEFT JOIN workspace_members wm
         ON wm.workspace_id = w.id
        AND wm.user_id = $1
       WHERE w.id = $2
         AND (w.owner_id = $1 OR wm.user_id = $1)`,
      [userId, workspaceId]
    );

    if (workspaceResult.rows.length === 0) {
      return res.status(403).json({
        success: false,
        message: "You do not have access to this workspace."
      });
    }

    // Fetch workspace files.
    const filesResult = await pool.query(
      `SELECT
         f.id,
         f.workspace_id,
         f.name,
         f.file_path,
         f.language,
         f.content,
         f.created_at,
         f.updated_at,
         COALESCE(MAX(fv.version_number), 0) AS latest_version
       FROM files f
       LEFT JOIN file_versions fv
         ON fv.file_id = f.id
       WHERE f.workspace_id = $1
       GROUP BY f.id
       ORDER BY f.updated_at DESC`,
      [workspaceId]
    );

    return res.status(200).json({
      success: true,
      message: "Workspace files fetched successfully.",
      files: filesResult.rows
    });

  } catch (error) {
    console.error("Fetch workspace files error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch workspace files."
    });
  }
}
