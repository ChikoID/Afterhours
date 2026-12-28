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

import {
  findSquareReplies,
  createSquareReply,
  reportSquarePost,
  reportSquareReply,
  type SquareReportResult,
} from "../repositories/square-thread.repository.js";

import {
  parseSquareResourceId,
  parseSquareReplyInput,
  parseSquareReplyFilters,
  parseSquareReportInput,
} from "../services/square.service.js";

import type { Response } from "express";

import { sendSuccess, sendError } from "../utils/response.js";

import { findSquarePerspectiveCandidates } from "../repositories/square.repository.js";

import {
  parsePerspectiveDiscoveryInput,
  discoverPerspectives,
} from "../services/perspective-discovery.service.js";

import {
  findSquareContributions,
  withdrawSquareContribution,
} from "../repositories/square.repository.js";

import {
  parseSquareContributionKind,
  parseSquareContributionFilters,
} from "../services/square.service.js";

import {
  notifySquareChange,
  type SquareChangeScope,
} from "../sockets/midnight-square.socket.js";

import type { Server } from "socket.io";

import type { Request } from "express";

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

const threadLimiter = rateLimit({
  windowMs: 60_000,

  limit: 10,

  standardHeaders: "draft-7",
  legacyHeaders: false,

  keyGenerator: (req) => {
    return `square-thread:${req.authUser!.id}`;
  },

  handler: (_req, res) => {
    sendError(
      res,
      429,
      "SQUARE_THREAD_RATE_LIMIT",
      "Please wait before sending another response.",
    );
  },
});

const reportLimiter = rateLimit({
  windowMs: 60_000,

  limit: 5,

  standardHeaders: "draft-7",
  legacyHeaders: false,

  keyGenerator: (req) => {
    return `square-report:${req.authUser!.id}`;
  },

  handler: (_req, res) => {
    sendError(
      res,
      429,
      "SQUARE_REPORT_RATE_LIMIT",
      "Please wait before submitting another report.",
    );
  },
});

const perspectiveDiscoveryLimiter = rateLimit({
  windowMs: 60_000,

  limit: 20,

  standardHeaders: "draft-7",
  legacyHeaders: false,

  keyGenerator: (req) => {
    return `square-discovery:${req.authUser!.id}`;
  },

  handler: (_req, res) => {
    sendError(
      res,
      429,
      "PERSPECTIVE_DISCOVERY_RATE_LIMIT",
      "Please wait before searching again.",
    );
  },
});

const contributionLimiter = rateLimit({
  windowMs: 60_000,

  limit: 10,

  standardHeaders: "draft-7",
  legacyHeaders: false,

  keyGenerator: (req) => {
    return `square-contributions:${req.authUser!.id}`;
  },

  handler: (_req, res) => {
    sendError(
      res,
      429,
      "SQUARE_CONTRIBUTION_RATE_LIMIT",
      "Please wait before making more changes.",
    );
  },
});

function sendSquareReportResult(res: Response, result: SquareReportResult) {
  if (result === "duplicate") {
    return sendError(
      res,
      409,
      "SQUARE_ALREADY_REPORTED",
      "You have already reported this contribution.",
    );
  }

  if (result === "unavailable") {
    return sendError(
      res,
      404,
      "SQUARE_REPORT_UNAVAILABLE",
      "This contribution cannot be reported.",
    );
  }

  return sendSuccess(
    res,
    {
      reported: true,
    },
    "Your report has been submitted for review.",
    201,
  );
}

function publishSquareChange(req: Request, scope: SquareChangeScope) {
  const io = req.app.get("io") as Server | undefined;

  if (!io) {
    return;
  }

  void notifySquareChange(io, scope).catch(() => {
    console.error("Midnight Square notification failed.");
  });
}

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

    publishSquareChange(req, "posts");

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

// Get anonymous discussion replies
router.get("/posts/:postId/replies", async (req, res, next) => {
  try {
    const postId = parseSquareResourceId(req.params.postId);

    const filters = parseSquareReplyFilters(req.query);

    if (postId === null || !filters) {
      return sendError(
        res,
        400,
        "INVALID_SQUARE_THREAD",
        "Invalid discussion ID or cursor.",
      );
    }

    const result = await findSquareReplies(postId, filters);

    if (!result) {
      return sendError(
        res,
        404,
        "SQUARE_THREAD_NOT_FOUND",
        "This discussion is unavailable.",
      );
    }

    return sendSuccess(
      res,
      result,
      "Discussion replies retrieved successfully.",
    );
  } catch (error) {
    next(error);
  }
});

// Publish an anonymous reply
router.post("/posts/:postId/replies", threadLimiter, async (req, res, next) => {
  try {
    const postId = parseSquareResourceId(req.params.postId);

    const input = parseSquareReplyInput(req.body);

    if (postId === null || !input) {
      return sendError(
        res,
        400,
        "INVALID_SQUARE_REPLY",
        "Provide a valid reply between 3 and 1000 characters.",
      );
    }

    const replyId = await createSquareReply(req.authUser!.id, postId, input);

    if (replyId === null) {
      return sendError(
        res,
        404,
        "SQUARE_THREAD_NOT_FOUND",
        "This discussion is unavailable.",
      );
    }

    return sendSuccess(
      res,
      {
        id: replyId,
      },
      "Your reply has been shared anonymously.",
      201,
    );
  } catch (error) {
    next(error);
  }
});

// Report an anonymous post
router.post("/posts/:postId/report", reportLimiter, async (req, res, next) => {
  try {
    const postId = parseSquareResourceId(req.params.postId);

    const input = parseSquareReportInput(req.body);

    if (postId === null || !input) {
      return sendError(
        res,
        400,
        "INVALID_SQUARE_REPORT",
        "Provide a valid reporting reason.",
      );
    }

    const result = await reportSquarePost(
      req.authUser!.id,
      postId,
      input.reason,
    );

    return sendSquareReportResult(res, result);
  } catch (error) {
    next(error);
  }
});

// Report an anonymous reply
router.post(
  "/posts/:postId/replies/:replyId/report",
  reportLimiter,
  async (req, res, next) => {
    try {
      const postId = parseSquareResourceId(req.params.postId);

      const replyId = parseSquareResourceId(req.params.replyId);

      const input = parseSquareReportInput(req.body);

      if (postId === null || replyId === null || !input) {
        return sendError(
          res,
          400,
          "INVALID_SQUARE_REPORT",
          "Provide a valid reporting reason.",
        );
      }

      const result = await reportSquareReply(
        req.authUser!.id,
        postId,
        replyId,
        input.reason,
      );

      return sendSquareReportResult(res, result);
    } catch (error) {
      next(error);
    }
  },
);

router.post(
  "/perspectives/discover",
  perspectiveDiscoveryLimiter,
  async (req, res, next) => {
    try {
      const input = parsePerspectiveDiscoveryInput(req.body);

      if (!input) {
        return sendError(
          res,
          400,
          "INVALID_PERSPECTIVE_DISCOVERY",
          "Provide a valid non-zero perspective vector.",
        );
      }

      const candidates = await findSquarePerspectiveCandidates(
        req.authUser!.id,
        input.topicId,
      );

      const result = discoverPerspectives(input.perspective, candidates);

      return sendSuccess(
        res,
        result,
        "Perspective discovery completed successfully.",
      );
    } catch (error) {
      next(error);
    }
  },
);

router.get("/contributions", async (req, res, next) => {
  try {
    const filters = parseSquareContributionFilters(req.query);

    if (!filters) {
      return sendError(
        res,
        400,
        "INVALID_SQUARE_CONTRIBUTION_FILTER",
        "Invalid contribution filter.",
      );
    }

    const data = await findSquareContributions(req.authUser!.id, filters);

    return sendSuccess(res, data, "Personal contributions retrieved.");
  } catch (error) {
    next(error);
  }
});

router.delete(
  "/contributions/:kind/:id",
  contributionLimiter,
  async (req, res, next) => {
    try {
      const kind = parseSquareContributionKind(req.params.kind);

      const id = parseSquareResourceId(req.params.id);

      if (kind === null || id === null) {
        return sendError(
          res,
          400,
          "INVALID_SQUARE_CONTRIBUTION",
          "Invalid contribution.",
        );
      }

      const withdrawn = await withdrawSquareContribution(
        req.authUser!.id,
        kind,
        id,
      );

      if (!withdrawn) {
        return sendError(
          res,
          404,
          "SQUARE_CONTRIBUTION_NOT_FOUND",
          "This contribution is unavailable.",
        );
      }

      publishSquareChange(req, kind);

      return sendSuccess(
        res,
        {
          withdrawn: true,
        },
        "Your contribution has been withdrawn.",
      );
    } catch (error) {
      next(error);
    }
  },
);

export default router;
