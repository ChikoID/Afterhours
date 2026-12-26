import type { Request, Response, NextFunction } from "express";
import { isEmotionVector } from "@afterhours/matrix";
import { discoverStories } from "../services/discovery.service.js";
import { sendSuccess, sendError } from "../utils/response.js";

export async function postDiscovery(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const body: unknown = req.body;

  if (
    !body ||
    typeof body !== "object" ||
    !("emotion" in body) ||
    !isEmotionVector(body.emotion)
  ) {
    sendError(res, 400, "INVALID_EMOTION_VECTOR", "Vektor emosi tidak valid");

    return;
  }

  try {
    const result = await discoverStories(body.emotion);
    sendSuccess(res, result, "Pencarian cerita berhasil");
  } catch (error) {
    next(error);
  }
}
