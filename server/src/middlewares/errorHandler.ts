import type { ErrorRequestHandler } from "express";
import { sendError } from "../utils/response.js";

export const errorHandler: ErrorRequestHandler = (error, _req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }

  if (
    error instanceof SyntaxError &&
    "status" in error &&
    error.status === 400
  ) {
    sendError(res, 400, "INVALID_JSON", "Format JSON tidak valid");
    return;
  }

  console.error("[Server Error]", error);
  sendError(res, 500, "INTERNAL_SERVER_ERROR", "Terjadi kesalahan pada server");
};
