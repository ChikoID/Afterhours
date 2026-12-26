import type { Request, Response, RequestHandler } from "express";

import {
  parseStoryId,
  parseStoryInput,
  storyService,
} from "../services/story.service.js";

import { sendSuccess, sendError } from "../utils/response.js";

type AuthenticatedHandler = (
  req: Request,
  res: Response,
  userId: number,
) => Promise<void>;

function storyHandler(handler: AuthenticatedHandler): RequestHandler {
  return async (req, res, next) => {
    try {
      const userId = req.authUser?.id;

      if (!userId) {
        sendError(res, 401, "UNAUTHORIZED", "Authentication is required.");

        return;
      }

      await handler(req, res, userId);
    } catch (error) {
      next(error);
    }
  };
}

function storyNotFound(res: Response) {
  sendError(res, 404, "STORY_NOT_FOUND", "Story was not found.");
}

function invalidStoryId(res: Response) {
  sendError(res, 400, "INVALID_STORY_ID", "Invalid story ID.");
}

function invalidStoryInput(res: Response) {
  sendError(
    res,
    400,
    "INVALID_STORY_INPUT",
    "Invalid title, content or emotion values.",
  );
}

export const create = storyHandler(async (req, res, userId) => {
  const input = parseStoryInput(req.body);

  if (!input) {
    invalidStoryInput(res);
    return;
  }

  const story = await storyService.create(userId, input);

  sendSuccess(res, { story }, "Story saved successfully.", 201);
});

export const getAll = storyHandler(async (req, res, userId) => {
  const beforeId =
    req.query.before === undefined ? null : parseStoryId(req.query.before);

  if (req.query.before !== undefined && beforeId === null) {
    invalidStoryId(res);
    return;
  }

  const result = await storyService.getAll(userId, beforeId);

  sendSuccess(res, result, "Stories retrieved successfully.");
});

export const getById = storyHandler(async (req, res, userId) => {
  const storyId = parseStoryId(req.params.id);

  if (storyId === null) {
    invalidStoryId(res);
    return;
  }

  const story = await storyService.getById(userId, storyId);

  if (!story) {
    storyNotFound(res);
    return;
  }

  sendSuccess(res, { story }, "Story retrieved successfully.");
});

export const update = storyHandler(async (req, res, userId) => {
  const storyId = parseStoryId(req.params.id);

  if (storyId === null) {
    invalidStoryId(res);
    return;
  }

  const input = parseStoryInput(req.body);

  if (!input) {
    invalidStoryInput(res);
    return;
  }

  const story = await storyService.update(userId, storyId, input);

  if (!story) {
    storyNotFound(res);
    return;
  }

  sendSuccess(res, { story }, "Story updated successfully.");
});

export const remove = storyHandler(async (req, res, userId) => {
  const storyId = parseStoryId(req.params.id);

  if (storyId === null) {
    invalidStoryId(res);
    return;
  }

  const deleted = await storyService.remove(userId, storyId);

  if (!deleted) {
    storyNotFound(res);
    return;
  }

  sendSuccess(res, null, "Story deleted successfully.");
});
