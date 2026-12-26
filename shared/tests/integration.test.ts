import { describe, expect, it } from "vitest";

import {
  calculateEmotionColor,
  emotionToTransformation,
  calculateLanternTransformation,
  cosineSimilarity,
  rankEmotionCandidates,
} from "../src/index.js";

describe("Matrix Engine Integration", () => {
  it("menghasilkan warna dan transformasi dari satu vektor emosi", () => {
    const emotion = [0.8, 0.6, 0.4, 0.2] as const;
    const color = calculateEmotionColor(emotion);
    const params = emotionToTransformation(emotion);
    const transformation = calculateLanternTransformation(params);

    expect(color.hex).toBe("#917EC0");
    expect(params.scaleX).toBeCloseTo(1.2);
    expect(params.scaleY).toBeCloseTo(1.4);
    expect(transformation.determinant).toBeCloseTo(1.68);
    expect(transformation.transformedArea).toBeCloseTo(5880);
  });

  it("menangani vektor nol pada seluruh modul", () => {
    const emotion = [0, 0, 0, 0] as const;
    const color = calculateEmotionColor(emotion);
    const params = emotionToTransformation(emotion);
    const transformation = calculateLanternTransformation(params);

    expect(color.isNeutral).toBe(true);
    expect(color.hex).toBe("#F4D5A0");
    expect(transformation.determinant).toBeCloseTo(1);
    expect(transformation.transformedArea).toBeCloseTo(3500);

    expect(cosineSimilarity(emotion, [1, 0, 0, 0])).toBeNull();
  });

  it("membedakan komposisi dan intensitas emosi", () => {
    const first = [0.8, 0.6, 0.4, 0.2] as const;
    const second = [0.4, 0.3, 0.2, 0.1] as const;
    const firstColor = calculateEmotionColor(first);
    const secondColor = calculateEmotionColor(second);

    expect(firstColor.hex).toBe(secondColor.hex);
    expect(cosineSimilarity(first, second)).toBeCloseTo(1);

    const firstTransform = calculateLanternTransformation(
      emotionToTransformation(first),
    );

    const secondTransform = calculateLanternTransformation(
      emotionToTransformation(second),
    );

    expect(firstTransform.transformedArea).not.toBeCloseTo(
      secondTransform.transformedArea,
    );
  });

  it("menghasilkan nilai finite pada intensitas maksimum", () => {
    const emotion = [1, 1, 1, 1] as const;
    const color = calculateEmotionColor(emotion);

    const transformation = calculateLanternTransformation(
      emotionToTransformation(emotion),
    );

    expect(
      color.rgb.every(
        (value) => Number.isFinite(value) && value >= 0 && value <= 255,
      ),
    ).toBe(true);

    expect(Number.isFinite(transformation.determinant)).toBe(true);
    expect(transformation.transformedArea).toBeCloseTo(7875);
  });

  it("mengurutkan cerita tanpa mengubah data kandidat", () => {
    const candidates = [
      {
        id: 1,
        emotion: [0, 1, 0, 0] as const,
      },
      {
        id: 2,
        emotion: [1, 0, 0, 0] as const,
      },
    ];

    const ranked = rankEmotionCandidates([1, 0, 0, 0], candidates);
    expect(ranked[0].story.id).toBe(2);
    expect(candidates.map((item) => item.id)).toEqual([1, 2]);
  });
});
