import type { RequestHandler } from "express";
import { env } from "../config/env.js";
import { sendError } from "../utils/response.js";

export const requireTrustedOrigin: RequestHandler = (req, res, next) => {
  const safeMethods = ["GET", "HEAD", "OPTIONS"];

  if (safeMethods.includes(req.method)) {
    next();
    return;
  }

  const origin = req.get("Origin");

  let refererOrigin: string | undefined;
  const referer = req.get("Referer");

  if (referer) {
    try {
      refererOrigin = new URL(referer).origin;
    } catch {
      refererOrigin = undefined;
    }
  }

  const trustedOrigin =
    origin === env.CLIENT_ORIGIN ||
    (origin === undefined && refererOrigin === env.CLIENT_ORIGIN);

  if (!trustedOrigin) {
    sendError(res, 403, "INVALID_ORIGIN", "Request origin is not allowed.");

    return;
  }

  next();
};
