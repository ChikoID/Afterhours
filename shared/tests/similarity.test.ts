import { describe, expect, it } from "vitest";

import {
  dotProduct,
  vectorMagnitude,
  cosineSimilarity,
  rankEmotionCandidates,
} from "../src/matrix/similarity.js";

describe("Similarity Engine", () => {
  it("menghitung dot product", () => {
    expect(dotProduct([1, 2, 3], [4, 5, 6])).toBe(32);
  });

  it("menghitung magnitudo vektor", () => {
    expect(vectorMagnitude([3, 4])).toBe(5);
  });

  it("menghasilkan similarity 1 pada vektor proporsional", () => {
    expect(
      cosineSimilarity([0.8, 0.6, 0.4, 0.2], [0.4, 0.3, 0.2, 0.1]),
    ).toBeCloseTo(1);
  });

  it("menghasilkan similarity 0 pada vektor ortogonal", () => {
    expect(cosineSimilarity([1, 0, 0, 0], [0, 1, 0, 0])).toBeCloseTo(0);
  });

  it("menghasilkan similarity negatif pada vektor berlawanan", () => {
    expect(cosineSimilarity([1, 0], [-1, 0])).toBeCloseTo(-1);
  });

  it("menghitung similarity parsial", () => {
    expect(cosineSimilarity([1, 1, 0, 0], [1, 0, 0, 0])).toBeCloseTo(
      Math.SQRT1_2,
    );
  });

  it("menghasilkan null untuk vektor nol", () => {
    expect(cosineSimilarity([0, 0, 0, 0], [1, 0, 0, 0])).toBeNull();
  });

  it("menolak vektor yang tidak valid", () => {
    expect(() => dotProduct([1, 2], [1])).toThrow();

    expect(() => vectorMagnitude([NaN])).toThrow();
  });

  it("mengurutkan cerita berdasarkan similarity", () => {
    const result = rankEmotionCandidates(
      [1, 0, 0, 0],

      [
        {
          id: 1,
          emotion: [0, 1, 0, 0],
        },
        {
          id: 2,
          emotion: [1, 0, 0, 0],
        },
        {
          id: 3,
          emotion: [0.5, 0.5, 0, 0],
        },
        {
          id: 4,
          emotion: [0, 0, 0, 0],
        },
      ],
    );

    expect(result.map((item) => item.story.id)).toEqual([2, 3, 1]);
  });

  it("tidak menghasilkan rekomendasi untuk referensi nol", () => {
    expect(
      rankEmotionCandidates(
        [0, 0, 0, 0],
        [
          {
            id: 1,
            emotion: [1, 0, 0, 0],
          },
        ],
      ),
    ).toEqual([]);
  });
});
