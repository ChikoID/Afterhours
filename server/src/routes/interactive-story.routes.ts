import { Router } from "express";

import { requireAuth } from "../middlewares/auth.middleware.js";

import { requireTrustedOrigin } from "../middlewares/origin.middleware.js";

import { sendSuccess, sendError } from "../utils/response.js";

import {
  findInteractiveStories,
  findInteractiveStoryPreview,
} from "../repositories/interactive-story.repository.js";

import { parseStorySlug } from "../services/interactive-story.service.js";

const router = Router();

router.use((_req, res, next) => {
  res.setHeader("Cache-Control", "no-store");
  next();
});

router.use(requireTrustedOrigin);
router.use(requireAuth);

router.get("/", async (_req, res, next) => {
  try {
    const stories = await findInteractiveStories();

    return sendSuccess(
      res,
      stories,
      "Interactive stories retrieved successfully.",
    );
  } catch (error) {
    next(error);
  }
});

router.get("/:slug", async (req, res, next) => {
  try {
    const slug = parseStorySlug(req.params.slug);

    if (slug === null) {
      return sendError(res, 400, "INVALID_SLUG", "Invalid story slug.");
    }

    const story = await findInteractiveStoryPreview(slug);

    if (!story) {
      return sendError(
        res,
        404,
        "STORY_NOT_FOUND",
        "Interactive story not found.",
      );
    }

    return sendSuccess(res, story, "Interactive story retrieved successfully.");
  } catch (error) {
    next(error);
  }
});

export default router;
