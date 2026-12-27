import { Router } from "express";

import { requireAuth } from "../middlewares/auth.middleware.js";

import { requireTrustedOrigin } from "../middlewares/origin.middleware.js";

import { findSquareTopics } from "../repositories/square.repository.js";

import { sendSuccess } from "../utils/response.js";

const router = Router();

router.use((_req, res, next) => {
  res.setHeader("Cache-Control", "no-store");
  next();
});

router.use(requireTrustedOrigin);
router.use(requireAuth);

router.get("/topics", async (_req, res, next) => {
  try {
    const topics = await findSquareTopics();

    return sendSuccess(
      res,
      topics,
      "Midnight Square topics retrieved successfully.",
    );
  } catch (error) {
    next(error);
  }
});

export default router;
