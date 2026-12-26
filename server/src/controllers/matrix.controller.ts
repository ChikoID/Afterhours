import type { Request, Response } from "express";

import {
  isEmotionVector,
  isLanternTransformationParams,
} from "@afterhours/matrix";

import {
  calculateEmotion,
  calculateTransformation,
} from "../services/matrix.service.js";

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

export function postTransformation(req: Request, res: Response): void {
  const body: unknown = req.body;

  const params =
    body && typeof body === "object" && "params" in body
      ? body.params
      : undefined;

  if (!isLanternTransformationParams(params)) {
    sendError(
      res,
      400,
      "INVALID_TRANSFORMATION",
      "Parameter transformasi tidak valid",
    );

    return;
  }

  const result = calculateTransformation(params);
  sendSuccess(res, result, "Perhitungan transformasi berhasil");
}
