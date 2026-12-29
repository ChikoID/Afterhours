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
    sendError(
      res,
      400,
      "INVALID_JSON",
      "Format JSON tidak valid.",
    );

    return;
  }

  if (
    error &&
    typeof error === "object" &&
    "type" in error &&
    error.type === "entity.too.large"
  ) {
    sendError(
      res,
      413,
      "PAYLOAD_TOO_LARGE",
      "Ukuran request melebihi batas yang diizinkan.",
    );

    return;
  }

  if (
    error &&
    typeof error === "object" &&
    "type" in error &&
    (
      error.type === "encoding.unsupported" ||
      error.type === "charset.unsupported"
    )
  ) {
    sendError(
      res,
      415,
      "UNSUPPORTED_ENCODING",
      "Request encoding tidak didukung.",
    );

    return;
  }

  console.error("[Server Error] Unexpected request failure.", error);

  sendError(
    res,
    500,
    "INTERNAL_SERVER_ERROR",
    "Terjadi kesalahan pada server.",
  );
};
