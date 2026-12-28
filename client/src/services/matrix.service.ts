import { apiGet, apiPost } from "@/services/api";

import type { MatrixModule } from "@/types/matrix-dashboard";

import type {
  EmotionVector,
  EmotionColorResult,
  TransformationParams,
  LanternTransformationResult,
  SimilarityResult,
  NarrativeState,
  StateTransitionMatrix,
  StateTransitionResult,
  PerspectiveVector,
  PerspectiveMatrixLensResult,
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

  calculateStateTransition(
    state: NarrativeState,
    matrix: StateTransitionMatrix,
  ) {
    return apiPost<StateTransitionResult>(
      "/api/matrix/state-transition",
      { state, matrix },
    );
  },

  calculatePerspective(
    reference: PerspectiveVector,
    candidate: PerspectiveVector,
  ) {
    return apiPost<PerspectiveMatrixLensResult>(
      "/api/matrix/perspective",
      { reference, candidate },
    );
  },

  getModules(): Promise<MatrixModule[]> {
    return apiGet<MatrixModule[]>("/api/matrix/modules");
  },
};
