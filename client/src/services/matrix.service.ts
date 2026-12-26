import { apiPost } from "./api";
import type { EmotionVector, EmotionColorResult } from "@afterhours/matrix";

export const matrixService = {
  calculateEmotion(emotion: EmotionVector): Promise<EmotionColorResult> {
    return apiPost<EmotionColorResult>("/api/matrix/emotion", { emotion });
  },
};
