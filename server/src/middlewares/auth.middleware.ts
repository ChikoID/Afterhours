import type { RequestHandler } from "express";
import { findSessionUser } from "../repositories/session.repository.js";
import { hashSessionToken, readSessionToken } from "../utils/session.js";
import { sendError } from "../utils/response.js";

export const requireAuth: RequestHandler = async (req, res, next) => {
  try {
    const token = readSessionToken(req);

    if (!token) {
      sendError(res, 401, "UNAUTHORIZED", "Authentication is required.");

      return;
    }

    const user = await findSessionUser(hashSessionToken(token));

    if (!user) {
      sendError(
        res,
        401,
        "SESSION_EXPIRED",
        "Your session is invalid or expired.",
      );

      return;
    }

    req.authUser = user;

    next();
  } catch (error) {
    next(error);
  }
};
