import { Router } from "express";
import type { Server } from "socket.io";

import { requireAuth } from "../middlewares/auth.middleware.js";
import { requireTrustedOrigin } from "../middlewares/origin.middleware.js";
import { sendSuccess, sendError } from "../utils/response.js";

import {
  findInteractionStatus,
  saveMemory,
  removeMemory,
  sendSupport,
  findMemories,
  findReceivedSupports,
} from "../repositories/interaction.repository.js";

import { parseLanternId } from "../services/lantern.service.js";
import { parseSupportKind } from "../services/interaction.service.js";
import { notifySupportOwner } from "../sockets/lantern.socket.js";

const router = Router();

router.use((_req, res, next) => {
  res.setHeader("Cache-Control", "no-store");
  next();
});

router.use(requireTrustedOrigin);
router.use(requireAuth);

router.get("/stories/:id", async (req, res, next) => {
  try {
    const id = parseLanternId(req.params.id);

    if (id === null) {
      return sendError(res, 400, "INVALID_ID", "Invalid story ID.");
    }

    const result = await findInteractionStatus(req.authUser!.id, id);

    if (!result) {
      return sendError(
        res,
        404,
        "NOT_AVAILABLE",
        "This lantern is no longer available.",
      );
    }

    return sendSuccess(res, result, "Interaction status retrieved.");
  } catch (error) {
    next(error);
  }
});

router.post("/stories/:id/memory", async (req, res, next) => {
  try {
    const id = parseLanternId(req.params.id);

    if (id === null) {
      return sendError(res, 400, "INVALID_ID", "Invalid story ID.");
    }

    const saved = await saveMemory(req.authUser!.id, id);

    if (!saved) {
      return sendError(
        res,
        404,
        "NOT_AVAILABLE",
        "This lantern cannot be saved.",
      );
    }

    return sendSuccess(res, { saved: true }, "Memory saved.");
  } catch (error) {
    next(error);
  }
});

router.delete("/stories/:id/memory", async (req, res, next) => {
  try {
    const id = parseLanternId(req.params.id);

    if (id === null) {
      return sendError(res, 400, "INVALID_ID", "Invalid story ID.");
    }

    await removeMemory(req.authUser!.id, id);

    return sendSuccess(res, { saved: false }, "Memory removed.");
  } catch (error) {
    next(error);
  }
});

router.post("/stories/:id/support", async (req, res, next) => {
  try {
    const id = parseLanternId(req.params.id);
    const kind = parseSupportKind(req.body?.kind);

    if (id === null || kind === null) {
      return sendError(
        res,
        400,
        "INVALID_SUPPORT",
        "Invalid supportive response.",
      );
    }

    const result = await sendSupport(req.authUser!.id, id, kind);

    if (!result) {
      return sendError(
        res,
        404,
        "NOT_AVAILABLE",
        "This lantern cannot receive support.",
      );
    }

    const io = req.app.get("io") as Server | undefined;

    if (io && result.created) {
      void notifySupportOwner(io, result.ownerId).catch(() => {
        console.error("Support notification failed.");
      });
    }

    return sendSuccess(
      res,
      { supportKind: result.kind },
      "Supportive response saved.",
    );
  } catch (error) {
    next(error);
  }
});

router.get("/memories", async (req, res, next) => {
  try {
    const raw = req.query.beforeId;
    const cursor = raw === undefined ? null : parseLanternId(raw);

    if (raw !== undefined && cursor === null) {
      return sendError(res, 400, "INVALID_CURSOR", "Invalid cursor.");
    }

    const result = await findMemories(req.authUser!.id, cursor);

    return sendSuccess(res, result, "Memories retrieved.");
  } catch (error) {
    next(error);
  }
});

router.get("/received", async (req, res, next) => {
  try {
    const raw = req.query.beforeId;
    const cursor = raw === undefined ? null : parseLanternId(raw);

    if (raw !== undefined && cursor === null) {
      return sendError(res, 400, "INVALID_CURSOR", "Invalid cursor.");
    }

    const result = await findReceivedSupports(req.authUser!.id, cursor);

    return sendSuccess(res, result, "Supportive responses retrieved.");
  } catch (error) {
    next(error);
  }
});

export default router;
