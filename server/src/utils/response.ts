import type { Response } from "express";
import { maskProfanity } from "@afterhours/matrix";
import type { ApiSuccess, ApiError } from "../types/api.js";

const visibleText = new Set([
  "title", "content", "storyTitle", "narrative", "description", "preview",
  "currentNodeTitle", "fromNodeTitle", "toNodeTitle", "choiceLabel", "endingTitle",
]);

function censorVisibleText(value: unknown, field = ""): unknown {
  if (typeof value === "string") return visibleText.has(field) ? maskProfanity(value) : value;
  if (Array.isArray(value)) return value.map(item => censorVisibleText(item, field));
  if (value && (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null)) {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, censorVisibleText(item, key)]));
  }
  return value;
}

export function sendSuccess<T>(
  res: Response,
  data: T,
  message = "Request berhasil",
  statusCode = 200,
): void {
  const response: ApiSuccess<T> = {
    success: true,
    message,
    data: censorVisibleText(data) as T,
  };

  res.status(statusCode).json(response);
}

export function sendError(
  res: Response,
  statusCode: number,
  code: string,
  message: string,
): void {
  const response: ApiError = {
    success: false,
    message,
    code,
  };

  res.status(statusCode).json(response);
}
