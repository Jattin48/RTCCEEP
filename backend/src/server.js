import app from "./app.js";
import { env } from "./config/env.js";
import "dotenv/config";


const server = app.listen(env.port, () => {
  console.log(`SHNOOR API running at http://localhost:${env.port}`);
  console.log(`Environment: ${env.nodeEnv}`);
});

function shutdown(signal) {
  console.log(`${signal} received. Shutting down SHNOOR API...`);
  server.close(() => process.exit(0));
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
