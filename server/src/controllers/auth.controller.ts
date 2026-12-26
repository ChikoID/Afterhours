import type { RequestHandler } from "express";
import type { Credentials } from "../types/auth.js";

import {
  authenticate,
  registerAccount,
  issueSession,
  revokeSession,
} from "../services/auth.service.js";

import {
  readSessionToken,
  setSessionCookie,
  clearSessionCookie,
} from "../utils/session.js";

import { sendSuccess, sendError } from "../utils/response.js";

function parseCredentials(
  body: unknown,
  isRegistration: boolean,
): Credentials | null {
  if (typeof body !== "object" || body === null) {
    return null;
  }

  const { username, password } = body as Partial<Credentials>;

  if (typeof username !== "string" || typeof password !== "string") {
    return null;
  }

  const normalizedUsername = username.trim().toLowerCase();

  if (!/^[a-z0-9_]{3,40}$/.test(normalizedUsername)) {
    return null;
  }

  const minLength = isRegistration ? 8 : 1;

  if (password.length < minLength || password.length > 128) {
    return null;
  }

  return {
    username: normalizedUsername,
    password,
  };
}

export const register: RequestHandler = async (req, res, next) => {
  try {
    const credentials = parseCredentials(req.body, true);

    if (!credentials) {
      sendError(
        res,
        400,
        "INVALID_CREDENTIALS",
        "Username must contain 3-40 letters, numbers or underscores. Password must contain 8-128 characters.",
      );

      return;
    }

    const user = await registerAccount(credentials);

    sendSuccess(res, { user }, "Account created successfully.", 201);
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

export const login: RequestHandler = async (req, res, next) => {
  try {
    const credentials = parseCredentials(req.body, false);

    if (!credentials) {
      sendError(
        res,
        400,
        "INVALID_CREDENTIALS",
        "Invalid username or password format.",
      );

      return;
    }

    const user = await authenticate(credentials);

    if (!user) {
      sendError(res, 401, "INVALID_LOGIN", "Incorrect username or password.");

      return;
    }

    const token = await issueSession(user.id, readSessionToken(req));

    setSessionCookie(res, token);

    sendSuccess(res, { user }, "Login successful.");
  } catch (error) {
    next(error);
  }
};

export const me: RequestHandler = (req, res) => {
  sendSuccess(res, { user: req.authUser }, "Session retrieved successfully.");
};

export const logout: RequestHandler = async (req, res, next) => {
  try {
    const token = readSessionToken(req);

    if (token) {
      await revokeSession(token);
    }

    clearSessionCookie(res);

    sendSuccess(res, null, "Logout successful.");
  } catch (error) {
    next(error);
  }
};
