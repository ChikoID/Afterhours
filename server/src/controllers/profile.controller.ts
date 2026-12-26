import type { RequestHandler } from "express";

import { getUserProfile, updateProfile } from "../services/profile.service.js";
import { isAvatarId } from "../constants/avatars.js";
import { sendSuccess, sendError } from "../utils/response.js";
import type { UpdateProfileInput } from "../types/profile.js";

function parseProfileInput(body: unknown): UpdateProfileInput | null {
  if (typeof body !== "object" || body === null) {
    return null;
  }

  const input = body as Record<string, unknown>;

  // Tolak field selain username dan avatar.
  const allowedFields = ["username", "avatar"];

  if (Object.keys(input).some((key) => !allowedFields.includes(key))) {
    return null;
  }

  if (typeof input.username !== "string") {
    return null;
  }

  const username = input.username.trim().toLowerCase();

  if (!/^[a-z0-9_]{3,40}$/.test(username)) {
    return null;
  }

  if (input.avatar !== null && !isAvatarId(input.avatar)) {
    return null;
  }

  return {
    username,
    avatar: input.avatar,
  };
}

export const getProfile: RequestHandler = async (req, res, next) => {
  try {
    const userId = req.authUser?.id;

    if (!userId) {
      sendError(res, 401, "UNAUTHORIZED", "Authentication is required.");

      return;
    }

    const user = await getUserProfile(userId);

    if (!user) {
      sendError(res, 404, "USER_NOT_FOUND", "User was not found.");

      return;
    }

    sendSuccess(res, { user }, "Profile retrieved successfully.");
  } catch (error) {
    next(error);
  }
};

export const editProfile: RequestHandler = async (req, res, next) => {
  try {
    const userId = req.authUser?.id;

    if (!userId) {
      sendError(res, 401, "UNAUTHORIZED", "Authentication is required.");

      return;
    }

    const input = parseProfileInput(req.body);

    if (!input) {
      sendError(res, 400, "INVALID_PROFILE", "Invalid username or avatar.");

      return;
    }

    const user = await updateProfile(userId, input);

    if (!user) {
      sendError(res, 404, "USER_NOT_FOUND", "User was not found.");

      return;
    }

    sendSuccess(res, { user }, "Profile updated successfully.");
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "ER_DUP_ENTRY"
    ) {
      sendError(res, 409, "USERNAME_TAKEN", "This username is unavailable.");

      return;
    }

    next(error);
  }
};
