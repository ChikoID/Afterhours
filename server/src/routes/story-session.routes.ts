import { Router } from "express";
import type { NextFunction, Request, Response } from "express";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { requireTrustedOrigin } from "../middlewares/origin.middleware.js";
import { sendSuccess, sendError } from "../utils/response.js";

import type { Server } from "socket.io";

import { notifyStoryOwner } from "../sockets/story-session.socket.js";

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
import {
  getStoryCollection,
  getCompletedJourney,
} from "../repositories/story-collection.repository.js";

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

    publishStoryChange(req);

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

    publishStoryChange(req);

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

    publishStoryChange(req);

    return sendSuccess(
      res,
      { session: withStoryMatrixSummary(session) },
      "Story restarted successfully.",
    );
  } catch (error) {
    handleSessionError(error, res, next);
  }
});

router.get("/collection", async (req, res, next) => {
  try {
    const rawCursor = req.query.beforeId;

    const cursor = rawCursor === undefined ? null : parseSessionId(rawCursor);

    if (rawCursor !== undefined && cursor === null) {
      return sendError(
        res,
        400,
        "INVALID_CURSOR",
        "Invalid collection cursor.",
      );
    }

    const collection = await getStoryCollection(req.authUser!.id, cursor);

    return sendSuccess(res, collection, "Story collection retrieved.");
  } catch (error) {
    handleSessionError(error, res, next);
  }
});

router.get("/collection/:endingId", async (req, res, next) => {
  try {
    const endingId = parseSessionId(req.params.endingId);

    if (endingId === null) {
      return sendError(res, 400, "INVALID_ENDING_ID", "Invalid ending ID.");
    }

    const journey = await getCompletedJourney(req.authUser!.id, endingId);

    if (!journey) {
      return sendError(
        res,
        404,
        "JOURNEY_NOT_FOUND",
        "Story journey not found.",
      );
    }

    return sendSuccess(res, { journey }, "Completed journey retrieved.");
  } catch (error) {
    handleSessionError(error, res, next);
  }
});

function publishStoryChange(req: Request) {
  const io = req.app.get("io") as Server | undefined;

  const userId = req.authUser?.id;

  if (!io || userId === undefined) {
    return;
  }

  void notifyStoryOwner(io, userId).catch(() => {
    console.error("Story progress notification failed.");
  });
}

export default router;
