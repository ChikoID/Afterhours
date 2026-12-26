import type { RequestHandler } from "express";
import { sendError } from "../utils/response.js";

export const notFound: RequestHandler = (_req, res) => {
  sendError(res, 404, "ROUTE_NOT_FOUND", "Endpoint tidak ditemukan");
};
