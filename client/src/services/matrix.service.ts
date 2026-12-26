import { apiPost } from "./api";

import type {
  EmotionVector,
  EmotionColorResult,
  TransformationParams,
  LanternTransformationResult,
} from "@afterhours/matrix";

export const matrixService = {
  calculateEmotion(emotion: EmotionVector): Promise<EmotionColorResult> {
    return apiPost<EmotionColorResult>("/api/matrix/emotion", { emotion });
  },

  calculateTransformation(
    params: TransformationParams,
  ): Promise<LanternTransformationResult> {
    return apiPost<LanternTransformationResult>("/api/matrix/transformation", {
      params,
    });
  },
};
