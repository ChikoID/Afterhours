import { pool } from "../config/database.js";

export async function checkHealth() {
  await pool.query("SELECT 1");

  return {
    server: "online",
    database: "connected",
    timestamp: new Date().toISOString(),
  };
}
