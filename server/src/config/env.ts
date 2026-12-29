import { config } from "dotenv";
import { fileURLToPath } from "node:url";

// Both src/config and dist/config are two levels below server/.env.
config({ path: fileURLToPath(new URL("../../.env", import.meta.url)) });

function parsePort(value: string, name: string): number {
  const port = Number(value);

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`${name} tidak valid`);
  }

  return port;
}

function requireEnv(name: string, optional = false): string {
  const value = process.env[name];

  if (!optional && !value) {
    throw new Error(`${name} belum dikonfigurasi`);
  }

  return value ?? "";
}

export const env = {
  NODE_ENV: process.env.NODE_ENV ?? "development",
  PORT: parsePort(process.env.PORT ?? "3001", "PORT"),
  CLIENT_ORIGIN: process.env.CLIENT_ORIGIN ?? "http://localhost:5173",
  DB_HOST: process.env.DB_HOST ?? "127.0.0.1",
  DB_PORT: parsePort(process.env.DB_PORT ?? "3306", "DB_PORT"),
  DB_USER: requireEnv("DB_USER"),
  DB_PASSWORD: requireEnv("DB_PASSWORD", true),
  DB_NAME: requireEnv("DB_NAME"),
  HOST: process.env.HOST ?? "127.0.0.1",
  SERVE_CLIENT: process.env.SERVE_CLIENT === "true",
};

if (env.NODE_ENV === "production") {
  const origin = new URL(env.CLIENT_ORIGIN);

  if (origin.protocol !== "https:" || origin.origin !== env.CLIENT_ORIGIN) {
    throw new Error("Production requires a valid HTTPS CLIENT_ORIGIN");
  }
}
