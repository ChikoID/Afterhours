import {
  calculateEmotionColor,
  calculateLanternTransformation,
} from "@afterhours/matrix";

import type { EmotionVector, TransformationParams } from "@afterhours/matrix";

export function calculateEmotion(emotion: EmotionVector) {
  return calculateEmotionColor(emotion);
}

export function calculateTransformation(params: TransformationParams) {
  return calculateLanternTransformation(params);
}
