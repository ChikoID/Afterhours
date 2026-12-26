import { calculateEmotionColor, isEmotionVector } from "./emotion.js";
import {
  applyTransformation,
  composeTransformation,
} from "./transformation.js";
import {
  calculateAreaScale,
  calculateTransformedArea,
  determinant2x2,
} from "./determinant.js";
import type { EmotionVector } from "../types/emotion.js";
import type { TransformationParams } from "../types/matrix.js";
import type { LanternTransformationResult } from "../types/lantern.js";

export const LANTERN_BODY_WIDTH = 48;
export const LANTERN_BODY_HEIGHT = 64;
export const LANTERN_BASE_AREA = LANTERN_BODY_WIDTH * LANTERN_BODY_HEIGHT;

const TRANSFORMATION_OBJECT_POINTS = [
  [-35, 35, 35, -35],
  [-25, -25, 25, 25],
];
const TRANSFORMATION_OBJECT_AREA = 3500;

export function calculateLanternTransformation(
  params: TransformationParams,
): LanternTransformationResult {
  const matrices = composeTransformation(params);
  const originalPoints = TRANSFORMATION_OBJECT_POINTS;
  const transformedPoints = applyTransformation(
    matrices.combined,
    originalPoints,
  );
  const determinant = determinant2x2(matrices.combined);
  const areaScale = calculateAreaScale(matrices.combined);
  const transformedArea = calculateTransformedArea(
    matrices.combined,
    TRANSFORMATION_OBJECT_AREA,
  );

  return {
    params,
    matrices,
    originalPoints,
    transformedPoints,
    determinant,
    areaScale,
    originalArea: TRANSFORMATION_OBJECT_AREA,
    transformedArea,
  };
}

export function emotionToTransformation(
  emotions: EmotionVector,
): TransformationParams {
  if (!isEmotionVector(emotions)) {
    throw new Error("Invalid emotion vector.");
  }

  const [sadness, anxiety, hope, calmness] = emotions;

  return {
    scaleX: 1 + 0.5 * hope,
    scaleY: 1 + 0.5 * sadness,
    rotationDegrees: 20 * (anxiety - calmness),
    shearX: 0.35 * (anxiety - calmness),
  };
}

export function calculateLantern(emotions: EmotionVector) {
  if (!isEmotionVector(emotions)) {
    throw new Error("Invalid emotion vector.");
  }

  const [sadness, anxiety, hope, calmness] = emotions;
  const color = calculateEmotionColor(emotions);

  const params: TransformationParams = {
    scaleX: 1 + 0.25 * hope + 0.15 * calmness,
    scaleY: 1 + 0.3 * sadness + 0.15 * anxiety,
    rotationDegrees: 12 * (hope - sadness),
    shearX: 0.22 * (anxiety - calmness),
  };

  const matrices = composeTransformation(params);
  const determinant = determinant2x2(matrices.combined);
  const areaScale = Math.abs(determinant);
  const transformedArea = LANTERN_BASE_AREA * areaScale;

  const intensity = (sadness + anxiety + hope + calmness) / 4;
  const glowOpacity = 0.2 + intensity * 0.55;

  return {
    emotion: [...emotions] as EmotionVector,
    color,
    params,
    matrices,
    determinant,
    areaScale,
    baseArea: LANTERN_BASE_AREA,
    transformedArea,
    intensity,
    glowOpacity,
  };
}

export type LanternResult = ReturnType<typeof calculateLantern>;
