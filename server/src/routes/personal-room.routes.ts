import { Router } from "express";

import { rateLimit } from "express-rate-limit";

import { requireAuth } from "../middlewares/auth.middleware.js";

import { requireTrustedOrigin } from "../middlewares/origin.middleware.js";

import { findRoomDecorations } from "../repositories/personal-room.repository.js";

import {
  parseRoomProductionPreview,
  prepareRoomProductionPreview,
} from "../services/room-production.service.js";

import { sendSuccess, sendError } from "../utils/response.js";

const router = Router();

const productionPreviewLimiter = rateLimit({
  windowMs: 60_000,

  limit: 30,

  standardHeaders: "draft-7",

  legacyHeaders: false,

  keyGenerator: (req) => {
    return `room-production-preview:$DIL1`;
  },

  handler: (_req, res) => {
    sendError(
      res,
      429,
      "ROOM_PREVIEW_RATE_LIMIT",
      "Please wait before calculating production again.",
    );
  },
});

router.use((_req, res, next) => {
  res.setHeader("Cache-Control", "no-store");

  next();
});

router.use(requireTrustedOrigin);

router.use(requireAuth);

/**
 * GET /api/personal-room/catalog
 */
router.get("/catalog", async (_req, res, next) => {
  try {
    const decorations = await findRoomDecorations();

    return sendSuccess(
      res,
      decorations,
      "Room decoration catalog retrieved successfully.",
    );
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/personal-room/production/preview
 *
 * Read-only calculation.
 * Does not modify inventory or resource balance.
 */
router.post(
  "/production/preview",
  productionPreviewLimiter,
  async (req, res, next) => {
    try {
      const input = parseRoomProductionPreview(req.body);

      if (!input) {
        return sendError(
          res,
          400,
          "INVALID_ROOM_PRODUCTION_INPUT",
          "Provide valid decoration IDs and idle duration.",
        );
      }

      const decorations = await findRoomDecorations();

      const result = prepareRoomProductionPreview(input, decorations);

      if (!result) {
        return sendError(
          res,
          400,
          "ROOM_DECORATION_UNAVAILABLE",
          "One or more decorations are unavailable.",
        );
      }

      return sendSuccess(
        res,
        result,
        "Room production preview calculated successfully.",
      );
    } catch (error) {
      next(error);
    }
  },
);

export default router;
