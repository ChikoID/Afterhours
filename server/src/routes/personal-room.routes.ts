import { Router } from "express";

import { requireAuth } from "../middlewares/auth.middleware.js";

import { requireTrustedOrigin } from "../middlewares/origin.middleware.js";

import { findRoomDecorations } from "../repositories/personal-room.repository.js";

import { sendSuccess } from "../utils/response.js";

const router = Router();

router.use((_req, res, next) => {
  res.setHeader("Cache-Control", "no-store");

  next();
});

router.use(requireTrustedOrigin);

router.use(requireAuth);

/**
 * Get available room decorations.
 *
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

export default router;
