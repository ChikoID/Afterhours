import express from "express";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { authRateLimiter } from "../src/middlewares/rate-limit.middleware.js";

describe("Authentication Rate Limiter", () => {
  it("membatasi lebih dari 10 percobaan", async () => {
    const app = express();

    app.post("/probe", authRateLimiter, (_req, res) => {
      res.sendStatus(204);
    });

    for (let index = 0; index < 10; index++) {
      const response = await request(app).post("/probe");

      expect(response.status).toBe(204);
    }

    const blocked = await request(app).post("/probe");

    expect(blocked.status).toBe(429);
  });
});
