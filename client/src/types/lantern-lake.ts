import type { EmotionVector } from "@afterhours/matrix";

export interface LakeStory {
  id: number;
  title: string;
  content: string;
  emotions: EmotionVector;
}

export interface LakeSlot {
  x: number;
  y: number;
}
