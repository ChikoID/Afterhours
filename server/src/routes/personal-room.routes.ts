import { Router, type ErrorRequestHandler, type Request } from "express";

import { rateLimit } from "express-rate-limit";
import type { Server } from "socket.io";

import { notifyRoomOwner } from "../sockets/personal-room.socket.js";

import { requireAuth } from "../middlewares/auth.middleware.js";

import { requireTrustedOrigin } from "../middlewares/origin.middleware.js";

import { findRoomDecorations } from "../repositories/personal-room.repository.js";

import {
  initializePersonalRoom,
  getPersonalRoom,
  unlockRoomDecoration,
  upsertRoomPlacement,
  removeRoomPlacement,
  getRoomIdleStatus,
  collectRoomResources,
} from "../repositories/room-inventory.repository.js";

import {
  parseRoomProductionPreview,
  prepareRoomProductionPreview,
} from "../services/room-production.service.js";

import {
  PersonalRoomError,
  parseRoomDecorationId,
  parseRoomRevisionQuery,
  parseUnlockRoomDecorationInput,
  parseUpsertRoomPlacementInput,
  parseRoomCollectionInput,
} from "../services/personal-room.service.js";

import { sendSuccess, sendError } from "../utils/response.js";

const router = Router();

const productionPreviewLimiter = rateLimit({
  windowMs: 60_000,
  limit: 30,
  standardHeaders: "draft-7",
  legacyHeaders: false,

  keyGenerator: (req) => "room-production-preview:" + String(req.authUser!.id),

  handler: (_req, res) => {
    sendError(
      res,
      429,
      "ROOM_PREVIEW_RATE_LIMIT",
      "Please wait before calculating production again.",
    );
  },
});

const roomMutationLimiter = rateLimit({
  windowMs: 60_000,
  limit: 60,
  standardHeaders: "draft-7",
  legacyHeaders: false,

  keyGenerator: (req) => "room-mutation:" + String(req.authUser!.id),

  handler: (_req, res) => {
    sendError(
      res,
      429,
      "ROOM_MUTATION_RATE_LIMIT",
      "Please wait before making more changes.",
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

/**
 * POST /api/personal-room/initialize
 */
router.post("/initialize", roomMutationLimiter, async (req, res, next) => {
  try {
    const room = await initializePersonalRoom(req.authUser!.id);

    return sendSuccess(res, room, "Your personal room is ready.");
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/personal-room/me
 */
router.get("/me", async (req, res, next) => {
  try {
    const room = await getPersonalRoom(req.authUser!.id);

    return sendSuccess(res, room, "Personal room retrieved successfully.");
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/personal-room/decorations/unlock
 */
router.post(
  "/decorations/unlock",
  roomMutationLimiter,
  async (req, res, next) => {
    try {
      const input = parseUnlockRoomDecorationInput(req.body);

      if (!input) {
        return sendError(
          res,
          400,
          "INVALID_ROOM_UNLOCK_INPUT",
          "Provide a valid decoration ID and room revision.",
        );
      }

      const room = await unlockRoomDecoration(req.authUser!.id, input);

      if (room.revision !== input.expectedRevision) {
        publishRoomChange(req, room.revision);
      }

      return sendSuccess(res, room, "Decoration unlocked successfully.", 201);
    } catch (error) {
      next(error);
    }
  },
);

/**
 * PUT /api/personal-room/placements/:decorationId
 */
router.put(
  "/placements/:decorationId",
  roomMutationLimiter,
  async (req, res, next) => {
    try {
      const decorationId = parseRoomDecorationId(req.params.decorationId);

      const input = parseUpsertRoomPlacementInput(req.body);

      if (decorationId === null || !input) {
        return sendError(
          res,
          400,
          "INVALID_ROOM_PLACEMENT",
          "Provide a valid decoration placement.",
        );
      }

      const room = await upsertRoomPlacement(
        req.authUser!.id,
        decorationId,
        input,
      );

      if (room.revision !== input.expectedRevision) {
        publishRoomChange(req, room.revision);
      }

      return sendSuccess(res, room, "Decoration placement saved successfully.");
    } catch (error) {
      next(error);
    }
  },
);

/**
 * DELETE /api/personal-room/placements/:decorationId
 */
router.delete(
  "/placements/:decorationId",
  roomMutationLimiter,
  async (req, res, next) => {
    try {
      const decorationId = parseRoomDecorationId(req.params.decorationId);

      const expectedRevision = parseRoomRevisionQuery(
        req.query.expectedRevision,
      );

      if (decorationId === null || expectedRevision === null) {
        return sendError(
          res,
          400,
          "INVALID_ROOM_PLACEMENT",
          "Provide a valid decoration ID and room revision.",
        );
      }

      const room = await removeRoomPlacement(
        req.authUser!.id,
        decorationId,
        expectedRevision,
      );

      if (room.revision !== expectedRevision) {
        publishRoomChange(req, room.revision);
      }

      return sendSuccess(res, room, "Decoration returned to your inventory.");
    } catch (error) {
      next(error);
    }
  },
);

/**
 * GET /api/personal-room/production/pending
 */
router.get(
  "/production/pending",
  productionPreviewLimiter,
  async (req, res, next) => {
    try {
      const result = await getRoomIdleStatus(
        req.authUser!.id,
      );

      return sendSuccess(
        res,
        result,
        "Pending production retrieved successfully.",
      );
    } catch (error) {
      next(error);
    }
  },
);

/**
 * POST /api/personal-room/production/collect
 */
router.post(
  "/production/collect",
  roomMutationLimiter,
  async (req, res, next) => {
    try {
      const input = parseRoomCollectionInput(req.body);

      if (!input) {
        return sendError(
          res,
          400,
          "INVALID_ROOM_COLLECTION_INPUT",
          "Provide a valid room revision.",
        );
      }

      const room = await collectRoomResources(
        req.authUser!.id,
        input.expectedRevision,
      );

      if (room.revision !== input.expectedRevision) {
        publishRoomChange(req, room.revision);
      }

      return sendSuccess(
        res,
        room,
        "Resource collection completed.",
      );
    } catch (error) {
      next(error);
    }
  },
);

function publishRoomChange(
  req: Request,
  revision: number
) {
  const io = req.app.get("io") as Server | undefined;
  const userId = req.authUser?.id;

  if (!io || userId === undefined) {
    return;
  }

  void notifyRoomOwner(io, userId, revision).catch(
    (error: unknown) => {
      console.error(
        "Failed to notify personal room change:",
        error
      );
    }
  );
}

/**
 * Converts known room errors into API responses.
 * Unknown errors continue to the global error handler.
 */
const handlePersonalRoomError: ErrorRequestHandler = (
  error,
  _req,
  res,
  next,
) => {
  if (!res.headersSent && error instanceof PersonalRoomError) {
    sendError(res, error.status, error.code, error.message);

    return;
  }

  next(error);
};

router.use(handlePersonalRoomError);

export default router;
