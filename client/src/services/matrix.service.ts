import { apiGet, apiPost } from "@/services/api";

import type { MatrixModule } from "@/types/matrix-dashboard";

import type {
  EmotionVector,
  EmotionColorResult,
  TransformationParams,
  LanternTransformationResult,
  SimilarityResult,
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

  compareEmotions(
    reference: EmotionVector,
    candidate: EmotionVector,
  ): Promise<SimilarityResult> {
    return apiPost<SimilarityResult>("/api/matrix/similarity", {
      reference,
      candidate,
    });
  },

  getModules(): Promise<MatrixModule[]> {
    return apiGet<MatrixModule[]>("/api/matrix/modules");
  },
};
