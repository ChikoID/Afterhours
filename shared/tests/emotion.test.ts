import { describe, expect, it } from "vitest";

import {
  isEmotionVector,
  normalizeEmotion,
  calculateEmotionColor,
} from "../src/matrix/emotion.js";

describe("Emotion Engine", () => {
  it("menerima vektor emosi yang valid", () => {
    expect(isEmotionVector([0.8, 0.6, 0.4, 0.2])).toBe(true);
  });

  it("menolak bentuk dan nilai emosi yang salah", () => {
    expect(isEmotionVector([1, 2])).toBe(false);

    expect(isEmotionVector([1.5, 0, 0, 0])).toBe(false);

    expect(isEmotionVector([-1, 0, 0, 0])).toBe(false);

    expect(isEmotionVector([NaN, 0, 0, 0])).toBe(false);

    expect(isEmotionVector(["1", 0, 0, 0])).toBe(false);
  });

  it("menormalisasi vektor emosi", () => {
    const result = normalizeEmotion([0.8, 0.6, 0.4, 0.2]);

    expect(result[0]).toBeCloseTo(0.4);
    expect(result[1]).toBeCloseTo(0.3);
    expect(result[2]).toBeCloseTo(0.2);
    expect(result[3]).toBeCloseTo(0.1);

    expect(result.reduce((sum, value) => sum + value, 0)).toBeCloseTo(1);
  });

  it("menghasilkan warna netral untuk vektor nol", () => {
    const result = calculateEmotionColor([0, 0, 0, 0]);

    expect(result.isNeutral).toBe(true);
    expect(result.normalized).toEqual([0, 0, 0, 0]);
    expect(result.rawRgb).toBeNull();
    expect(result.rgb).toEqual([244, 213, 160]);
    expect(result.hex).toBe("#F4D5A0");
  });

  it("menghasilkan warna sadness murni", () => {
    const result = calculateEmotionColor([1, 0, 0, 0]);

    expect(result.rgb).toEqual([85, 105, 230]);
    expect(result.hex).toBe("#5569E6");
  });

  it("menghasilkan RGB gabungan yang benar", () => {
    const result = calculateEmotionColor([0.8, 0.6, 0.4, 0.2]);

    expect(result.rawRgb?.[0]).toBeCloseTo(145.1);
    expect(result.rawRgb?.[1]).toBeCloseTo(126.1);
    expect(result.rawRgb?.[2]).toBeCloseTo(191.9);

    expect(result.rgb).toEqual([145, 126, 192]);
    expect(result.hex).toBe("#917EC0");
  });

  it("menghasilkan warna sama pada vektor proporsional", () => {
    const first = calculateEmotionColor([0.8, 0.6, 0.4, 0.2]);

    const second = calculateEmotionColor([0.4, 0.3, 0.2, 0.1]);

    expect(first.rgb).toEqual(second.rgb);
  });

  it("menolak perhitungan emosi yang tidak valid", () => {
    expect(() => calculateEmotionColor([-1, 0, 0, 0])).toThrow();
  });

  it("tidak mengubah vektor emosi awal", () => {
    const emotion = [0.8, 0.6, 0.4, 0.2] as const;

    calculateEmotionColor(emotion);

    expect(emotion).toEqual([0.8, 0.6, 0.4, 0.2]);
  });
});
