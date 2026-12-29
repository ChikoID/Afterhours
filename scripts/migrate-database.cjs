const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const serverDirectory = path.join(root, "server");
const envPath = path.join(serverDirectory, ".env");
const migrationsDirectory = path.join(root, "database", "migrations");

const dotenv = require(require.resolve("dotenv", { paths: [serverDirectory] }));
const mysql = require(require.resolve("mysql2/promise", { paths: [serverDirectory] }));

dotenv.config({ path: envPath });

const required = (name) => {
  const value = process.env[name];
  if (!value) throw new Error(`${name} belum dikonfigurasi di server/.env`);
  return value;
};

const escapeIdentifier = (identifier) => "`" + identifier.replace(/`/g, "``") + "`";
const host = process.env.DB_HOST ?? "127.0.0.1";
const port = Number(process.env.DB_PORT ?? "3306");
const user = required("DB_USER");
const password = process.env.DB_PASSWORD ?? "";
const database = required("DB_NAME");

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("DB_PORT tidak valid.");
}

async function migrate() {
  let connection;
  try {
    connection = await mysql.createConnection({
      host: "localhost",
      port,
      user,
      password,
      multipleStatements: true,
    });

    await connection.query(
      `CREATE DATABASE IF NOT EXISTS ${escapeIdentifier(database)} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
    await connection.query(`USE ${escapeIdentifier(database)}`);

    const [tables] = await connection.query(
      "SELECT TABLE_NAME FROM information_schema.TABLES WHERE TABLE_SCHEMA = ?",
      [database]
    );
    const tableNames = tables.map((row) => row.TABLE_NAME);
    const hasMigrationHistory = tableNames.includes("migration_history");

    if (tableNames.length > 0 && !hasMigrationHistory) {
      throw new Error(
        `Database "${database}" sudah memiliki tabel tetapi belum punya migration_history. ` +
          "Migration tidak dijalankan agar schema yang ada tidak rusak."
      );
    }

    await connection.query(`
      CREATE TABLE IF NOT EXISTS migration_history (
        migration_name VARCHAR(255) PRIMARY KEY,
        applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB
    `);

    const [appliedRows] = await connection.query(
      "SELECT migration_name FROM migration_history"
    );
    const applied = new Set(appliedRows.map((row) => row.migration_name));
    if (tableNames.length > 0 && applied.size === 0) {
      throw new Error(
        `Database "${database}" sudah memiliki tabel tetapi migration_history kosong. ` +
          "Migration tidak dijalankan agar schema yang ada tidak rusak."
      );
    }
    const migrationFiles = fs
      .readdirSync(migrationsDirectory)
      .filter((file) => /^\d+_.+\.sql$/.test(file))
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

    let appliedCount = 0;
    for (const migrationFile of migrationFiles) {
      if (applied.has(migrationFile)) {
        console.log(`Lewati: ${migrationFile} (sudah dijalankan)`);
        continue;
      }

      let sql = fs.readFileSync(path.join(migrationsDirectory, migrationFile), "utf8");
      sql = sql.replace(
        /^USE\s+afterhours\s*;/i,
        `USE ${escapeIdentifier(database)};`
      );

      console.log(`Jalankan: ${migrationFile}`);
      await connection.query(sql);
      await connection.query(
        "INSERT INTO migration_history (migration_name) VALUES (?)",
        [migrationFile]
      );
      appliedCount++;
    }

    console.log(
      `Migration selesai. ${appliedCount} migration baru dijalankan untuk database "${database}".`
    );
  } finally {
    if (connection) await connection.end();
  }
}

migrate().catch((error) => {
  console.error(`Migration gagal: ${error.message}`);
  process.exitCode = 1;
});
