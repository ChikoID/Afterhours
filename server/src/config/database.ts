import mysql from "mysql2/promise";
import { env } from "./env.js";

export const pool = mysql.createPool({
  host: env.DB_HOST,
  port: env.DB_PORT,
  user: env.DB_USER,
  password: env.DB_PASSWORD,
  database: env.DB_NAME,

  waitForConnections: true,
  connectionLimit: 10,

  charset: "utf8mb4",
  decimalNumbers: true,
});

export async function connectDatabase(): Promise<void> {
  await pool.query("SELECT 1");

  console.log("Database MySQL berhasil terhubung.");
}
