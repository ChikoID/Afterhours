import { describe, expect, it, vi } from "vitest";

vi.mock("../src/config/env.js", () => ({
  env: {
    NODE_ENV: "test",
  },
}));

import { hashPassword, verifyPassword } from "../src/utils/password.js";

import { createSessionToken, hashSessionToken } from "../src/utils/session.js";

describe("Password Utility", () => {
  const password = "testing-only-password";

  it("menghasilkan password hash", async () => {
    const hash = await hashPassword(password);

    expect(hash).not.toBe(password);
    expect(hash).toMatch(/^scrypt-v1\$/);
  });

  it("menghasilkan hash berbeda karena random salt", async () => {
    const firstHash = await hashPassword(password);

    const secondHash = await hashPassword(password);

    expect(firstHash).not.toBe(secondHash);
  });

  it("memverifikasi password yang benar", async () => {
    const hash = await hashPassword(password);

    const valid = await verifyPassword(password, hash);

    expect(valid).toBe(true);
  });

  it("menolak password yang salah", async () => {
    const hash = await hashPassword(password);

    const valid = await verifyPassword("incorrect-password", hash);

    expect(valid).toBe(false);
  });

  it("menolak format password hash yang tidak valid", async () => {
    const valid = await verifyPassword(password, "invalid-hash");

    expect(valid).toBe(false);
  });
});

describe("Session Utility", () => {
  it("menghasilkan token dengan 64 karakter hex", () => {
    const token = createSessionToken();

    expect(token).toMatch(/^[a-f0-9]{64}$/);
  });

  it("menghasilkan token yang berbeda", () => {
    expect(createSessionToken()).not.toBe(createSessionToken());
  });

  it("menghasilkan hash token yang konsisten", () => {
    const token = createSessionToken();

    expect(hashSessionToken(token)).toBe(hashSessionToken(token));
  });

  it("tidak menyimpan token dalam bentuk asli", () => {
    const token = createSessionToken();

    const hash = hashSessionToken(token);

    expect(hash).toMatch(/^[a-f0-9]{64}$/);
    expect(hash).not.toBe(token);
  });
});
