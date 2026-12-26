export type EmotionVector = readonly [
  sadness: number,
  anxiety: number,
  hope: number,
  calmness: number,
];

export type RGB = readonly [red: number, green: number, blue: number];

export type EmotionColorResult = {
  emotion: EmotionVector;
  normalized: EmotionVector;
  sum: number;
  rawRgb: RGB | null;
  rgb: RGB;
  hex: string;
  isNeutral: boolean;
};
