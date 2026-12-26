import type {
  EmotionVector,
  EmotionColorResult,
  RGB,
} from "../types/emotion.js";

import { multiplyMatrices } from "./operations.js";

/**
 * Matriks warna berukuran 3x4.
 *
 * Baris = Red, Green, Blue.
 * Kolom = Sadness, Anxiety, Hope, Calmness.
 */
export const EMOTION_COLOR_MATRIX = [
  [85, 172, 255, 85],
  [105, 90, 183, 205],
  [230, 215, 90, 174],
] as const;

/**
 * Warna default jika seluruh emosi bernilai nol.
 */
export const NEUTRAL_COLOR: RGB = [244, 213, 160];

/**
 * Memvalidasi bentuk dan nilai vektor emosi.
 */
export function isEmotionVector(value: unknown): value is EmotionVector {
  if (!Array.isArray(value) || value.length !== 4) {
    return false;
  }

  return [0, 1, 2, 3].every((index) => {
    const emotion = value[index];

    return (
      typeof emotion === "number" &&
      Number.isFinite(emotion) &&
      emotion >= 0 &&
      emotion <= 1
    );
  });
}

/**
 * Normalisasi vektor sehingga total bobot = 1.
 */
export function normalizeEmotion(emotion: EmotionVector): EmotionVector {
  if (!isEmotionVector(emotion)) {
    throw new Error("Vektor emosi tidak valid");
  }

  const sum = emotion.reduce((total, value) => total + value, 0);

  if (sum === 0) {
    return [0, 0, 0, 0];
  }

  return [
    emotion[0] / sum,
    emotion[1] / sum,
    emotion[2] / sum,
    emotion[3] / sum,
  ];
}

/**
 * Mengubah RGB integer ke format HEX.
 */
function rgbToHex(rgb: RGB): string {
  return (
    "#" +
    rgb
      .map((value) => value.toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase()
  );
}

/**
 * Menghitung warna lentera dari vektor emosi.
 */
export function calculateEmotionColor(
  emotion: EmotionVector,
): EmotionColorResult {
  const normalized = normalizeEmotion(emotion);

  const sum = emotion.reduce((total, value) => total + value, 0);

  if (sum === 0) {
    return {
      emotion: [...emotion],
      normalized,
      sum,
      rawRgb: null,
      rgb: NEUTRAL_COLOR,
      hex: rgbToHex(NEUTRAL_COLOR),
      isNeutral: true,
    };
  }

  const emotionColumn = normalized.map((value) => [value]);
  const result = multiplyMatrices(EMOTION_COLOR_MATRIX, emotionColumn);
  const rawRgb: RGB = [result[0][0], result[1][0], result[2][0]];

  const rgb: RGB = [
    Math.round(rawRgb[0]),
    Math.round(rawRgb[1]),
    Math.round(rawRgb[2]),
  ];

  return {
    emotion: [...emotion],
    normalized,
    sum,
    rawRgb,
    rgb,
    hex: rgbToHex(rgb),
    isNeutral: false,
  };
}
