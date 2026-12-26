import type { Request, Response } from "express";
import { isEmotionVector } from "@afterhours/matrix";
import { calculateEmotion } from "../services/matrix.service.js";
import { sendSuccess, sendError } from "../utils/response.js";

export function postEmotion(req: Request, res: Response): void {
  const body: unknown = req.body;

  const emotion =
    body && typeof body === "object" && "emotion" in body
      ? body.emotion
      : undefined;

  if (!isEmotionVector(emotion)) {
    sendError(
      res,
      400,
      "INVALID_EMOTION_VECTOR",
      "Vektor emosi harus berisi empat angka dengan rentang 0 sampai 1",
    );

    return;
  }

  const result = calculateEmotion(emotion);
  sendSuccess(res, result, "Perhitungan emosi berhasil");
}
