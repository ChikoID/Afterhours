import "dotenv/config";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import mysql from "mysql2/promise";

const required = (name: string): string => {
  const value = process.env[name];
  if (!value) throw new Error(`${name} belum dikonfigurasi`);
  return value;
};

const seedFiles = [
  "001_users_sessions.sql",
  "002_stories.sql",
  "003_story_reports.sql",
  "004_lantern_publishing.sql",
  "005_memories_and_support.sql",
  "006_heartbreak_cafe.sql",
  "007_story_sessions.sql",
  "008_midnight_square_topics.sql",
  "009_square_perspectives.sql",
  "010_square_threads.sql",
  "011_room_decorations.sql",
];

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const seedsDirectory = path.resolve(scriptDirectory, "../../../database/seeds");

const connection = await mysql.createConnection({
  host: process.env.DB_HOST ?? "127.0.0.1",
  port: Number(process.env.DB_PORT ?? "3306"),
  user: required("DB_USER"),
  password: process.env.DB_PASSWORD ?? "",
  database: required("DB_NAME"),
  multipleStatements: true,
});

try {
  for (const seedFile of seedFiles) {
    const sql = await readFile(path.join(seedsDirectory, seedFile), "utf8");
    await connection.query(sql);
    console.log(`Seed dijalankan: ${seedFile}`);
  }
} finally {
  await connection.end();
}
