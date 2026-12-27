import { Router } from "express";

import type { NextFunction, Response } from "express";

import { requireAuth } from "../middlewares/auth.middleware.js";

import { requireTrustedOrigin } from "../middlewares/origin.middleware.js";

import { sendSuccess, sendError } from "../utils/response.js";

import {
  getStorySession,
  startStorySession,
  applyStoryChoice,
  restartStorySession,
} from "../repositories/story-session.repository.js";

import {
  StorySessionError,
  parseSessionId,
  parseStartSession,
  parseSessionChoice,
  parseSessionRestart,
} from "../services/story-session.service.js";

import { parseStorySlug } from "../services/interactive-story.service.js";
import { withStoryMatrixSummary } from "../services/story-matrix.service.js";

const router = Router();

router.use((_req, res, next) => {
  res.setHeader("Cache-Control", "no-store");
  next();
});

router.use(requireTrustedOrigin);
router.use(requireAuth);

function handleSessionError(error: unknown, res: Response, next: NextFunction) {
  if (error instanceof StorySessionError) {
    return sendError(res, error.status, error.code, error.message);
  }

  next(error);
}

router.get("/by-story/:slug", async (req, res, next) => {
  try {
    const slug = parseStorySlug(req.params.slug);

    if (slug === null) {
      return sendError(res, 400, "INVALID_SLUG", "Invalid story slug.");
    }

    const session = await getStorySession(req.authUser!.id, slug);

    return sendSuccess(
      res,
      { session: session ? withStoryMatrixSummary(session) : null },
      "Story progress retrieved.",
    );
  } catch (error) {
    handleSessionError(error, res, next);
  }
});

router.post("/start", async (req, res, next) => {
  try {
    const input = parseStartSession(req.body);

    if (!input) {
      return sendError(res, 400, "INVALID_STORY", "Invalid story input.");
    }

    const session = await startStorySession(req.authUser!.id, input.slug);

    return sendSuccess(
      res,
      { session: withStoryMatrixSummary(session) },
      "Story session ready.",
    );
  } catch (error) {
    handleSessionError(error, res, next);
  }
});

router.post("/:id/choose", async (req, res, next) => {
  try {
    const id = parseSessionId(req.params.id);

    const input = parseSessionChoice(req.body);

    if (id === null || input === null) {
      return sendError(res, 400, "INVALID_CHOICE", "Invalid story choice.");
    }

    const session = await applyStoryChoice(
      req.authUser!.id,
      id,
      input.choiceId,
      input.expectedRevision,
    );

    return sendSuccess(
      res,
      { session: withStoryMatrixSummary(session) },
      "Story progress saved.",
    );
  } catch (error) {
    handleSessionError(error, res, next);
  }
});

router.post("/:id/restart", async (req, res, next) => {
  try {
    const id = parseSessionId(req.params.id);

    const input = parseSessionRestart(req.body);

    if (id === null || input === null) {
      return sendError(res, 400, "INVALID_RESTART", "Invalid restart request.");
    }

    const session = await restartStorySession(
      req.authUser!.id,
      id,
      input.expectedRevision,
    );

    return sendSuccess(
      res,
      { session: withStoryMatrixSummary(session) },
      "Story restarted successfully.",
    );
  } catch (error) {
    handleSessionError(error, res, next);
  }
});

export default router;
