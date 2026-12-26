import type { EmotionVector } from "../types/emotion.js";
import type { TransformationParams } from "../types/matrix.js";
import type { LanternTransformationResult } from "../types/lantern.js";
import { isEmotionVector } from "./emotion.js";

import {
  composeTransformation,
  applyTransformation,
} from "./transformation.js";

import {
  determinant2x2,
  calculateAreaScale,
  calculateTransformedArea,
} from "./determinant.js";

/**
 * Koordinat awal objek persegi panjang lentera.
 *
 * Lebar = 50
 * Tinggi = 70
 */
export const LANTERN_POINTS = [
  [-25, 25, 25, -25],
  [-35, -35, 35, 35],
] as const;

export const LANTERN_AREA = 50 * 70;

/**
 * Memvalidasi batas parameter visual lentera.
 */
export function isLanternTransformationParams(
  value: unknown,
): value is TransformationParams {
  if (!value || typeof value !== "object") {
    return false;
  }

  const params = value as Record<string, unknown>;

  function isInRange(number: unknown, min: number, max: number): boolean {
    return (
      typeof number === "number" &&
      Number.isFinite(number) &&
      number >= min &&
      number <= max
    );
  }

  return (
    isInRange(params.scaleX, 0.5, 2) &&
    isInRange(params.scaleY, 0.5, 2) &&
    isInRange(params.rotationDegrees, -45, 45) &&
    isInRange(params.shearX, -0.6, 0.6)
  );
}

/**
 * Mengubah intensitas emosi menjadi
 * parameter transformasi visual.
 */
export function emotionToTransformation(
  emotion: EmotionVector,
): TransformationParams {
  if (!isEmotionVector(emotion)) {
    throw new Error("Vektor emosi tidak valid");
  }

  const [sadness, anxiety, hope, calmness] = emotion;

  return {
    scaleX: 1 + 0.5 * hope,
    scaleY: 1 + 0.5 * sadness,
    rotationDegrees: 20 * (anxiety - calmness),
    shearX: 0.35 * (anxiety - calmness),
  };
}

/**
 * Menghasilkan seluruh perhitungan
 * transformasi objek lentera.
 */
export function calculateLanternTransformation(
  params: TransformationParams,
): LanternTransformationResult {
  if (!isLanternTransformationParams(params)) {
    throw new Error("Parameter transformasi lentera tidak valid");
  }

  const matrices = composeTransformation(params);

  const transformedPoints = applyTransformation(
    matrices.combined,
    LANTERN_POINTS,
  );

  const determinant = determinant2x2(matrices.combined);

  return {
    params: { ...params },
    matrices,
    originalPoints: LANTERN_POINTS,
    transformedPoints,
    determinant,
    areaScale: calculateAreaScale(matrices.combined),
    originalArea: LANTERN_AREA,
    transformedArea: calculateTransformedArea(matrices.combined, LANTERN_AREA),
  };
}
