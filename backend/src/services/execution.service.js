
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";

// ==========================================
// Execution Configuration
// ==========================================

const EXECUTION_TIMEOUT = 10000;
const MAX_OUTPUT_SIZE = 1024 * 1024;
const MAX_CODE_SIZE = 100000;
const MAX_INPUT_SIZE = 10000;

// ==========================================
// Language Configuration
// ==========================================

const LANGUAGE_CONFIG = {
  javascript: {
    image: "node:22-alpine",
    filename: "main.js",
    runtime: "node"
  },

  python: {
    image: "python:3.12-alpine",
    filename: "main.py",
    runtime: "python"
  }
};

// ==========================================
// Execute Code
// ==========================================

export const executeCode = async ({
  language,
  code,
  input = ""
}) => {
  const config = LANGUAGE_CONFIG[language];

  if (!config) {
    throw new Error("Unsupported programming language.");
  }

  if (typeof code !== "string" || !code.trim()) {
    throw new Error("Code cannot be empty.");
  }

  if (Buffer.byteLength(code, "utf8") > MAX_CODE_SIZE) {
    throw new Error("Code size exceeds the allowed limit.");
  }

  if (typeof input !== "string" || Buffer.byteLength(input, "utf8") > MAX_INPUT_SIZE) {
    throw new Error("Invalid input.");
  }

  return new Promise((resolve, reject) => {
    // ------------------------------------------
    // Prepare Container
    // ------------------------------------------

    const containerName = `shnoor-${randomUUID()}`;
    const encodedCode = Buffer.from(code, "utf8").toString("base64");

    const dockerArgs = [
      "run",
      "--rm",
      "-i",
      "--name",
      containerName,

      // Resource limits
      "--memory",
      "128m",
      "--cpus",
      "0.5",
      "--pids-limit",
      "64",

      // Security restrictions
      "--network",
      "none",
      "--read-only",
      "--cap-drop",
      "ALL",
      "--security-opt",
      "no-new-privileges",
      "--user",
      "1000:1000",

      // Temporary workspace
      "--tmpfs",
      "/workspace:rw,nosuid,nodev,noexec,size=16m,uid=1000,gid=1000,mode=700",

      // Runtime image
      config.image,

      // Create code file and execute it
      "sh",
      "-c",
      `printf '%s' "$1" | base64 -d > "/workspace/${config.filename}" && exec ${config.runtime} "/workspace/${config.filename}"`,
      "sh",
      encodedCode
    ];

    const docker = spawn("docker", dockerArgs, {
      stdio: ["pipe", "pipe", "pipe"],
      windowsHide: true
    });

    // ------------------------------------------
    // Output Handling
    // ------------------------------------------

    let stdout = Buffer.alloc(0);
    let stderr = Buffer.alloc(0);
    let totalOutputSize = 0;

    let outputExceeded = false;
    let timedOut = false;
    let settled = false;

    const finish = (result) => {
      if (settled) return;

      settled = true;
      clearTimeout(timer);

      resolve(result);
    };

    const killContainer = () => {
      const killer = spawn("docker", ["kill", containerName], {
        windowsHide: true,
        stdio: "ignore"
      });

      killer.on("error", () => {});
    };

    const collectOutput = (current, chunk) => {
      const remaining = MAX_OUTPUT_SIZE - totalOutputSize;
      const accepted = chunk.subarray(0, Math.max(remaining, 0));

      totalOutputSize += accepted.length;

      if (chunk.length > remaining) {
        outputExceeded = true;
        killContainer();
      }

      return Buffer.concat([current, accepted]);
    };

    // ------------------------------------------
    // Execution Timeout
    // ------------------------------------------

    const timer = setTimeout(() => {
      timedOut = true;
      killContainer();
    }, EXECUTION_TIMEOUT);

    // ------------------------------------------
    // Capture Output
    // ------------------------------------------

    docker.stdout.on("data", (chunk) => {
      stdout = collectOutput(stdout, chunk);
    });

    docker.stderr.on("data", (chunk) => {
      stderr = collectOutput(stderr, chunk);
    });

    // ------------------------------------------
    // Error Handling
    // ------------------------------------------

    docker.on("error", (error) => {
      if (settled) return;

      clearTimeout(timer);

      reject(
        new Error(`Docker execution failed: ${error.message}`)
      );
    });

    // ------------------------------------------
    // Execution Result
    // ------------------------------------------

    docker.on("close", (exitCode) => {
      if (timedOut) {
        return finish({
          success: false,
          output: stdout.toString("utf8"),
          error: "Execution timed out after 10 seconds."
        });
      }

      if (outputExceeded) {
        return finish({
          success: false,
          output: stdout.toString("utf8"),
          error: "Output exceeded the 1 MB limit."
        });
      }

      finish({
        success: exitCode === 0,
        output: stdout.toString("utf8"),
        error: stderr.toString("utf8"),
        exitCode
      });
    });

    // ------------------------------------------
    // Pass User Input to Program
    // ------------------------------------------

    docker.stdin.on("error", () => {
      // Ignore stdin errors if the process closes early.
    });

    docker.stdin.end(input);
  });
};
