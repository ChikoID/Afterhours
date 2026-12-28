import { rateLimit } from "express-rate-limit";

import { sendError } from "../utils/response.js";

export const matrixRateLimiter = rateLimit({
  windowMs: 60_000,
  limit: 120,
  standardHeaders: "draft-7",
  legacyHeaders: false,

  handler: (_req, res) => {
    sendError(
      res,
      429,
      "MATRIX_RATE_LIMIT",
      "Please wait before performing another calculation.",
    );
  },
});

export const discoveryRateLimiter = rateLimit({
  windowMs: 60_000,
  limit: 30,
  standardHeaders: "draft-7",
  legacyHeaders: false,

  handler: (_req, res) => {
    sendError(
      res,
      429,
      "DISCOVERY_RATE_LIMIT",
      "Please wait before searching again.",
    );
  },
});
