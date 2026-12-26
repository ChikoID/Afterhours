import { Router } from "express";
import type { Server } from "socket.io";

import { requireAuth } from "../middlewares/auth.middleware.js";
import { requireTrustedOrigin } from "../middlewares/origin.middleware.js";
import { sendSuccess, sendError } from "../utils/response.js";

import {
  findLanterns,
  releaseLantern,
  withdrawLantern,
  reportLantern,
} from "../repositories/lantern.repository.js";

import {
  parseLanternId,
  parseLanternPage,
  parseReportReason,
} from "../services/lantern.service.js";

import { findDiscoveryCandidates } from "../repositories/lantern.repository.js";

import {
  parseDiscoveryInput,
  isZeroVector,
  rankDiscoveryCandidates,
} from "../services/emotional-discovery.service.js";

const router = Router();

router.use((_req, res, next) => {
  res.setHeader("Cache-Control", "no-store");
  next();
});

router.use(requireTrustedOrigin);
router.use(requireAuth);

router.post("/discover", async (req, res, next) => {
  try {
    const input = parseDiscoveryInput(req.body);

    if (!input) {
      return sendError(
        res,
        400,
        "INVALID_EMOTIONS",
        "Invalid emotional discovery input.",
      );
    }

    if (isZeroVector(input.emotions)) {
      return sendError(
        res,
        400,
        "ZERO_EMOTION_VECTOR",
        "Select at least one emotion.",
      );
    }

    const candidates = await findDiscoveryCandidates(
      req.authUser!.id,
      input.excludeId,
    );

    const matches = rankDiscoveryCandidates(input.emotions, candidates);

    return sendSuccess(
      res,
      {
        reference: input.emotions,
        matches,
      },
      "Similar lanterns retrieved successfully.",
    );
  } catch (error) {
    next(error);
  }
});

router.get("/", async (req, res, next) => {
  try {
    const page = parseLanternPage(req.query.page);

    if (page === null) {
      return sendError(res, 400, "INVALID_PAGE", "Invalid page number.");
    }

    const result = await findLanterns(page);

    return sendSuccess(res, result, "Lanterns retrieved successfully.");
  } catch (error) {
    next(error);
  }
});

router.get("/mine", async (req, res, next) => {
  try {
    const page = parseLanternPage(req.query.page);

    if (page === null) {
      return sendError(res, 400, "INVALID_PAGE", "Invalid page number.");
    }

    const result = await findLanterns(page, req.authUser!.id);

    return sendSuccess(res, result, "Your lanterns retrieved successfully.");
  } catch (error) {
    next(error);
  }
});

router.post("/:id/release", async (req, res, next) => {
  try {
    const id = parseLanternId(req.params.id);

    if (id === null) {
      return sendError(res, 400, "INVALID_ID", "Invalid story ID.");
    }

    if (process.env.NODE_ENV === "production") {
      return sendError(
        res,
        403,
        "PUBLISHING_DISABLED",
        "Public publishing is not available yet.",
      );
    }

    const released = await releaseLantern(req.authUser!.id, id);

    if (!released) {
      return sendError(
        res,
        404,
        "STORY_NOT_AVAILABLE",
        "This story cannot be released.",
      );
    }

    const io = req.app.get("io") as Server | undefined;

    io?.of("/lanterns").emit("lantern:released");

    return sendSuccess(res, { id }, "Your lantern has been released.");
  } catch (error) {
    next(error);
  }
});

// Withdraw published story
router.post("/:id/withdraw", async (req, res, next) => {
  try {
    const id = parseLanternId(req.params.id);

    if (id === null) {
      return sendError(res, 400, "INVALID_ID", "Invalid story ID.");
    }

    const withdrawn = await withdrawLantern(req.authUser!.id, id);

    if (!withdrawn) {
      return sendError(
        res,
        404,
        "LANTERN_NOT_AVAILABLE",
        "This lantern cannot be withdrawn.",
      );
    }

    const io = req.app.get("io") as Server | undefined;

    io?.of("/lanterns").emit("lantern:changed");

    return sendSuccess(res, { id }, "Your story is private again.");
  } catch (error) {
    next(error);
  }
});

router.post("/:id/report", async (req, res, next) => {
  try {
    const id = parseLanternId(req.params.id);

    const reason = parseReportReason(req.body?.reason);

    if (id === null || reason === null) {
      return sendError(res, 400, "INVALID_REPORT", "Invalid report details.");
    }

    const reported = await reportLantern(req.authUser!.id, id, reason);

    if (!reported) {
      return sendError(
        res,
        404,
        "LANTERN_NOT_AVAILABLE",
        "This lantern cannot be reported.",
      );
    }

    const io = req.app.get("io") as Server | undefined;

    io?.of("/lanterns").emit("lantern:changed");

    return sendSuccess(res, { id }, "Report submitted successfully.");
  } catch (error) {
    next(error);
  }
});

export default router;
