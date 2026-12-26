import { rateLimit } from "express-rate-limit";
import { sendError } from "../utils/response.js";

export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,

  handler: (_req, res) => {
    sendError(
      res,
      429,
      "TOO_MANY_REQUESTS",
      "Too many authentication attempts. Please try again later.",
    );
  },
});
