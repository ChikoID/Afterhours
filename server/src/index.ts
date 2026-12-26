import { createServer } from "node:http";
import app from "./app.js";
import { env } from "./config/env.js";

const server = createServer(app);

server.listen(env.PORT, () => {
  console.log("----------------------------------------");
  console.log("  AFTERHOURS - Backend Server");
  console.log("----------------------------------------");
  console.log(`  Environment : ${env.NODE_ENV}`);
  console.log(`  Server      : http://localhost:${env.PORT}`);
  console.log("----------------------------------------");
});
