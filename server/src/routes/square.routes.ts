import { Router } from "express";

import { rateLimit } from "express-rate-limit";

import { requireAuth } from "../middlewares/auth.middleware.js";

import { requireTrustedOrigin } from "../middlewares/origin.middleware.js";

import {
  findSquareTopics,
  findSquarePosts,
  createSquarePost,
} from "../repositories/square.repository.js";

import {
  parseSquarePostInput,
  parseSquarePostFilters,
} from "../services/square.service.js";

import { sendSuccess, sendError } from "../utils/response.js";

const router = Router();

const publishLimiter = rateLimit({
  windowMs: 60_000,

  limit: 5,

  standardHeaders: "draft-7",
  legacyHeaders: false,

  keyGenerator: (req) => {
    return `square:${req.authUser!.id}`;
  },

  handler: (_req, res) => {
    sendError(
      res,
      429,
      "SQUARE_RATE_LIMIT",
      "Please wait before publishing another thought.",
    );
  },
});

router.use((_req, res, next) => {
  res.setHeader("Cache-Control", "no-store");

  next();
});

router.use(requireTrustedOrigin);
router.use(requireAuth);

// Get active discussion topics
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

// Get anonymous discussion posts
router.get("/posts", async (req, res, next) => {
  try {
    const filters = parseSquarePostFilters(req.query);

    if (!filters) {
      return sendError(
        res,
        400,
        "INVALID_SQUARE_FILTER",
        "Invalid discussion filter or cursor.",
      );
    }

    const result = await findSquarePosts(filters);

    return sendSuccess(res, result, "Discussion posts retrieved successfully.");
  } catch (error) {
    next(error);
  }
});

// Publish an anonymous discussion
router.post("/posts", publishLimiter, async (req, res, next) => {
  try {
    const input = parseSquarePostInput(req.body);

    if (!input) {
      return sendError(
        res,
        400,
        "INVALID_SQUARE_POST",
        "Provide a valid topic, title, content, and optional perspective vector.",
      );
    }

    const userId = req.authUser!.id;

    const postId = await createSquarePost(userId, input);

    if (postId === null) {
      return sendError(
        res,
        404,
        "SQUARE_TOPIC_NOT_FOUND",
        "The selected discussion topic is unavailable.",
      );
    }

    return sendSuccess(
      res,
      {
        id: postId,
      },
      "Your thought has been shared anonymously.",
      201,
    );
  } catch (error) {
    next(error);
  }
});

export default router;
