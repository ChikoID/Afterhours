import {
  calculateEmotionColor,
  calculateLanternTransformation,
  calculateVectorSimilarity,
} from "@afterhours/matrix";

import type { EmotionVector, TransformationParams } from "@afterhours/matrix";

export function calculateEmotion(emotion: EmotionVector) {
  return calculateEmotionColor(emotion);
}

export function calculateTransformation(params: TransformationParams) {
  return calculateLanternTransformation(params);
}

export function compareEmotions(
  reference: EmotionVector,
  candidate: EmotionVector,
) {
  return calculateVectorSimilarity(reference, candidate);
}
