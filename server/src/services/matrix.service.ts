import { calculateEmotionColor } from "@afterhours/matrix";
import type { EmotionVector } from "@afterhours/matrix";

export function calculateEmotion(emotion: EmotionVector) {
  return calculateEmotionColor(emotion);
}
