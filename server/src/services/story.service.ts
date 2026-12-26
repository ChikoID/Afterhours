import { isEmotionVector } from "@afterhours/matrix";
import type { StoryInput } from "../types/story.js";

import {
  createStory,
  findPrivateStories,
  findPrivateStory,
  updateStory,
  deleteStory,
} from "../repositories/story.repository.js";

function roundEmotion(value: number): number {
  return Math.round(value * 1000) / 1000;
}

export function parseStoryInput(body: unknown): StoryInput | null {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return null;
  }

  const input = body as Record<string, unknown>;

  const allowedFields = ["title", "content", "emotions"];

  if (Object.keys(input).some((key) => !allowedFields.includes(key))) {
    return null;
  }

  if (typeof input.title !== "string" || typeof input.content !== "string") {
    return null;
  }

  const title = input.title.trim();
  const content = input.content.trim();

  if (title.length < 1 || title.length > 120) {
    return null;
  }

  if (content.length < 1 || content.length > 5000) {
    return null;
  }

  if (!Array.isArray(input.emotions) || !isEmotionVector(input.emotions)) {
    return null;
  }

  const [sadness, anxiety, hope, calmness] = input.emotions;

  return {
    title,
    content,

    emotions: [
      roundEmotion(sadness),
      roundEmotion(anxiety),
      roundEmotion(hope),
      roundEmotion(calmness),
    ],
  };
}

export function parseStoryId(value: unknown): number | null {
  if (typeof value !== "string" || !/^[1-9][0-9]*$/.test(value)) {
    return null;
  }

  const id = Number(value);

  if (!Number.isSafeInteger(id) || id > 4294967295) {
    return null;
  }

  return id;
}

export const storyService = {
  create: createStory,
  getAll: findPrivateStories,
  getById: findPrivateStory,
  update: updateStory,
  remove: deleteStory,
};
