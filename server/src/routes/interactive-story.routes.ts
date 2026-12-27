import { Router } from "express";

import { requireAuth } from "../middlewares/auth.middleware.js";

import { requireTrustedOrigin } from "../middlewares/origin.middleware.js";

import { sendSuccess, sendError } from "../utils/response.js";

import {
  findInteractiveStories,
  findInteractiveStoryPreview,
} from "../repositories/interactive-story.repository.js";

import { parseStorySlug } from "../services/interactive-story.service.js";

import { applyStateTransition } from "@afterhours/matrix";

import { findStoryStateLab } from "../repositories/interactive-story.repository.js";

import {
  prepareStateLab,
  parseStateLabInput,
} from "../services/state-transition.service.js";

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

router.get("/:slug/state-lab", async (req, res, next) => {
  try {
    const slug = parseStorySlug(req.params.slug);

    if (slug === null) {
      return sendError(res, 400, "INVALID_SLUG", "Invalid story slug.");
    }

    const data = await findStoryStateLab(slug);

    if (!data) {
      return sendError(
        res,
        404,
        "STORY_NOT_FOUND",
        "Interactive story not found.",
      );
    }

    const lab = prepareStateLab(data);

    return sendSuccess(res, lab, "State lab retrieved successfully.");
  } catch (error) {
    next(error);
  }
});

router.post("/:slug/state-lab", async (req, res, next) => {
  try {
    const slug = parseStorySlug(req.params.slug);

    const input = parseStateLabInput(req.body);

    if (slug === null || input === null) {
      return sendError(
        res,
        400,
        "INVALID_TRANSITION",
        "Invalid transition input.",
      );
    }

    const data = await findStoryStateLab(slug);

    if (!data) {
      return sendError(
        res,
        404,
        "STORY_NOT_FOUND",
        "Interactive story not found.",
      );
    }

    const lab = prepareStateLab(data);

    const choice = lab.choices.find((item) => item.id === input.choiceId);

    if (!choice) {
      return sendError(
        res,
        404,
        "CHOICE_NOT_FOUND",
        "Choice not available in this state lab.",
      );
    }

    const result = applyStateTransition(input.state, choice.matrix);

    return sendSuccess(
      res,
      {
        choiceId: choice.id,
        choiceLabel: choice.label,
        ...result,
      },
      "State transition calculated successfully.",
    );
  } catch (error) {
    next(error);
  }
});

export default router;
