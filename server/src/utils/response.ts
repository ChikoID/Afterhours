import type { Response } from "express";

import type { ApiSuccess, ApiError } from "../types/api.js";

export function sendSuccess<T>(
  res: Response,
  data: T,
  message = "Request berhasil",
  statusCode = 200,
): void {
  const response: ApiSuccess<T> = {
    success: true,
    message,
    data,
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
