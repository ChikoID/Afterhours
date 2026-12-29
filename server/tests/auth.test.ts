import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import request from "supertest";
import type { RequestHandler } from "express";

vi.mock("../src/config/env.js", () => ({
  env: {
    NODE_ENV: "test",
    PORT: 3001,
    CLIENT_ORIGIN: "http://localhost:5173",
  },
}));

vi.mock("../src/config/database.js", () => ({
  pool: {
    query: vi.fn(),
    execute: vi.fn(),
  },

  connectDatabase: vi.fn(),
}));

vi.mock("../src/repositories/user.repository.js", async () => {
  const { userRepository } = await import("./helpers/auth-store.js");

  return userRepository;
});

vi.mock("../src/repositories/session.repository.js", async () => {
  const { sessionRepository } = await import("./helpers/auth-store.js");

  return sessionRepository;
});

vi.mock("../src/middlewares/rate-limit.middleware.js", () => {
  const authRateLimiter: RequestHandler = (_req, _res, next) => next();

  return { authRateLimiter };
});

import app from "../src/app.js";
import { authStore } from "./helpers/auth-store.js";
import { hashPassword, verifyPassword } from "../src/utils/password.js";
import { hashSessionToken } from "../src/utils/session.js";

const ORIGIN = "http://localhost:5173";
const PASSWORD = "testing-only-password";
const TOKEN = "a".repeat(64);
const COOKIE = `afterhours.sid=${TOKEN}`;

let password: string;

beforeAll(async () => {
  password = await hashPassword(PASSWORD);
});

beforeEach(() => {
  authStore.reset();

  authStore.users.set(1, {
    id: 1,
    username: "midnight_soul",
    avatar: "cat",
    password,
  });

  authStore.users.set(2, {
    id: 2,
    username: "quietmoon",
    avatar: null,
    password,
  });

  authStore.sessions.set(hashSessionToken(TOKEN), {
    userId: 1,
    expiresAt: Date.now() + 60_000,
  });
});

describe("Authentication API", () => {
  it("berhasil membuat akun baru", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .set("Origin", ORIGIN)
      .send({
        username: "new_lantern",
        password: PASSWORD,
      });

    expect(response.status).toBe(201);

    expect(response.body.data.user).toEqual({
      id: 3,
      username: "new_lantern",
      avatar: null,
    });

    const stored = authStore.users.get(3)!;

    expect(stored.password).not.toBe(PASSWORD);

    expect(await verifyPassword(PASSWORD, stored.password)).toBe(true);
  });

  it("menolak logout dari origin yang tidak dipercaya", async () => {
    await request(app)
      .post("/api/auth/logout")
      .set("Origin", "https://untrusted.example")
      .set("Cookie", COOKIE)
      .expect(403);

    expect(authStore.sessions.has(hashSessionToken(TOKEN))).toBe(true);

    await request(app).get("/api/auth/me").set("Cookie", COOKIE).expect(200);
  });

  it("menolak username duplikat", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .set("Origin", ORIGIN)
      .send({
        username: "midnight_soul",
        password: PASSWORD,
      });

    expect(response.status).toBe(409);
  });

  it("menerima password tepat 8 karakter", async () => {
    await request(app)
      .post("/api/auth/register")
      .set("Origin", ORIGIN)
      .send({ username: "new_lantern", password: "abcd1234" })
      .expect(201);
  });

  it("menolak password 7 karakter", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .set("Origin", ORIGIN)
      .send({
        username: "new_lantern",
        password: "abcd123",
      });

    expect(response.status).toBe(400);
  });

  it("berhasil login dan membuat cookie session", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .set("Origin", ORIGIN)
      .send({
        username: "midnight_soul",
        password: PASSWORD,
      });

    expect(response.status).toBe(200);

    const cookie = String(response.headers["set-cookie"]);

    expect(cookie).toContain("afterhours.sid=");
    expect(cookie).toContain("HttpOnly");
    expect(cookie).toContain("SameSite=Lax");

    expect(response.body.data.user).not.toHaveProperty("password");
  });

  it("menerima login tanpa Origin jika Referer berasal dari origin terpercaya", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .set("Referer", `${ORIGIN}/register`)
      .send({
        username: "midnight_soul",
        password: PASSWORD,
      });

    expect(response.status).toBe(200);
  });

  it("menolak login tanpa Origin jika Referer berasal dari origin tidak terpercaya", async () => {
    await request(app)
      .post("/api/auth/login")
      .set("Referer", "https://untrusted.example/register")
      .send({
        username: "midnight_soul",
        password: PASSWORD,
      })
      .expect(403);
  });

  it("menolak password login yang salah", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .set("Origin", ORIGIN)
      .send({
        username: "midnight_soul",
        password: "incorrect-password",
      });

    expect(response.status).toBe(401);
  });

  it("berhasil mengakses session yang valid", async () => {
    const response = await request(app)
      .get("/api/auth/me")
      .set("Cookie", COOKIE);

    expect(response.status).toBe(200);

    expect(response.body.data.user.username).toBe("midnight_soul");

    expect(response.headers["cache-control"]).toBe("no-store");
  });

  it("menolak request tanpa session", async () => {
    const response = await request(app).get("/api/auth/me");

    expect(response.status).toBe(401);
  });

  it("menolak session kedaluwarsa", async () => {
    authStore.sessions.set(hashSessionToken(TOKEN), {
      userId: 1,
      expiresAt: Date.now() - 1000,
    });

    const response = await request(app)
      .get("/api/auth/me")
      .set("Cookie", COOKIE);

    expect(response.status).toBe(401);
  });

  it("menolak login dari origin tidak diizinkan", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .set("Origin", "https://example.invalid")
      .send({
        username: "midnight_soul",
        password: PASSWORD,
      });

    expect(response.status).toBe(403);
  });

  it("mengganti token session ketika login ulang", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .set("Origin", ORIGIN)
      .set("Cookie", COOKIE)
      .send({
        username: "midnight_soul",
        password: PASSWORD,
      });

    expect(response.status).toBe(200);

    const cookie = String(response.headers["set-cookie"]);
    const newToken = cookie.match(/afterhours\.sid=([a-f0-9]{64})/)?.[1];

    expect(newToken).toBeDefined();
    expect(newToken).not.toBe(TOKEN);

    expect(authStore.sessions.has(hashSessionToken(TOKEN))).toBe(false);

    expect(authStore.sessions.has(hashSessionToken(newToken!))).toBe(true);

    expect(authStore.sessions.has(newToken!)).toBe(false);
  });

  it("menghapus session ketika logout", async () => {
    const response = await request(app)
      .post("/api/auth/logout")
      .set("Origin", ORIGIN)
      .set("Cookie", COOKIE);

    expect(response.status).toBe(200);

    expect(authStore.sessions.has(hashSessionToken(TOKEN))).toBe(false);

    expect(String(response.headers["set-cookie"])).toContain(
      "afterhours.sid=;",
    );

    const check = await request(app).get("/api/auth/me").set("Cookie", COOKIE);

    expect(check.status).toBe(401);
  });
});

describe("Profile API", () => {
  it("berhasil mendapatkan profil", async () => {
    const response = await request(app)
      .get("/api/profile/me")
      .set("Cookie", COOKIE);

    expect(response.status).toBe(200);

    expect(response.body.data.user).toEqual({
      id: 1,
      username: "midnight_soul",
      avatar: "cat",
    });
  });

  it("berhasil mengubah username dan avatar", async () => {
    const response = await request(app)
      .put("/api/profile/me")
      .set("Origin", ORIGIN)
      .set("Cookie", COOKIE)
      .send({
        username: "new_midnight",
        avatar: "fox",
      });

    expect(response.status).toBe(200);

    expect(response.body.data.user.username).toBe("new_midnight");

    expect(response.body.data.user.avatar).toBe("fox");

    expect(authStore.users.get(1)?.password).toBe(password);
  });

  it("menolak avatar yang tidak valid", async () => {
    const response = await request(app)
      .put("/api/profile/me")
      .set("Origin", ORIGIN)
      .set("Cookie", COOKIE)
      .send({
        username: "midnight_soul",
        avatar: "unknown",
      });

    expect(response.status).toBe(400);
  });

  it("menolak perubahan username duplikat", async () => {
    const response = await request(app)
      .put("/api/profile/me")
      .set("Origin", ORIGIN)
      .set("Cookie", COOKIE)
      .send({
        username: "quietmoon",
        avatar: "cat",
      });

    expect(response.status).toBe(409);
  });

  it("menolak perubahan profil tanpa login", async () => {
    const response = await request(app)
      .put("/api/profile/me")
      .set("Origin", ORIGIN)
      .send({
        username: "new_username",
        avatar: "moon",
      });

    expect(response.status).toBe(401);
  });

  it("menolak manipulasi ID pengguna", async () => {
    const response = await request(app)
      .put("/api/profile/me")
      .set("Origin", ORIGIN)
      .set("Cookie", COOKIE)
      .send({
        id: 2,
        username: "changed_username",
        avatar: "fox",
      });

    expect(response.status).toBe(400);

    expect(authStore.users.get(2)?.username).toBe("quietmoon");
  });

  it("menolak update profil dari origin lain", async () => {
    const response = await request(app)
      .put("/api/profile/me")
      .set("Origin", "https://example.invalid")
      .set("Cookie", COOKIE)
      .send({
        username: "new_username",
        avatar: "moon",
      });

    expect(response.status).toBe(403);
  });

  it("berhasil mengembalikan avatar default", async () => {
    const response = await request(app)
      .put("/api/profile/me")
      .set("Origin", ORIGIN)
      .set("Cookie", COOKIE)
      .send({
        username: "midnight_soul",
        avatar: null,
      });

    expect(response.status).toBe(200);

    expect(response.body.data.user.avatar).toBeNull();
  });
});
