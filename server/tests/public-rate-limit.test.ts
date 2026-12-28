import express from "express";
import request from "supertest";

import { describe, expect, it } from "vitest";

import { discoveryRateLimiter } from "../src/middlewares/public-rate-limit.middleware.js";

describe("Public API Rate Limiter", () => {
  it("rejects requests after reaching the discovery limit", async () => {
    const app = express();

    app.post("/discover", discoveryRateLimiter, (_req, res) => {
      res.json({ success: true });
    });

    for (let index = 0; index < 30; index++) {
      await request(app).post("/discover").expect(200);
    }

    const response = await request(app).post("/discover").expect(429);

    expect(response.body.code).toBe("DISCOVERY_RATE_LIMIT");
  });
});
