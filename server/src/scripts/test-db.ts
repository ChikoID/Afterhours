import { pool } from "../config/database.js";

async function testDatabase(): Promise<void> {
  try {
    console.log("Menguji koneksi database AFTERHOURS...");

    await pool.query("SELECT 1");

    console.log("Koneksi database berhasil!");

    const [tables] = await pool.query("SHOW TABLES");

    console.log("Daftar tabel:");
    console.table(tables);
  } catch (error) {
    console.error("Koneksi database gagal:", error);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

void testDatabase();
