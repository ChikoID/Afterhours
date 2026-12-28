import { describe, expect, it } from "vitest";

import { calculateRoomTransformation } from "../src/matrix/room-transformation.js";

describe("Room Transformation Engine", () => {
  it("menghasilkan transformasi identitas", () => {
    const result = calculateRoomTransformation(0, 100);

    expect(result.combined).toEqual([
      [1, 0],
      [0, 1],
    ]);

    expect(result.determinant).toBe(1);
    expect(result.areaScale).toBe(1);
  });

  it("menggabungkan rotasi dan scaling", () => {
    const result = calculateRoomTransformation(90, 150);

    expect(result.combined[0][0]).toBeCloseTo(0);
    expect(result.combined[0][1]).toBeCloseTo(-1.5);
    expect(result.combined[1][0]).toBeCloseTo(1.5);
    expect(result.combined[1][1]).toBeCloseTo(0);

    expect(result.cssMatrix).toBe("matrix(0, 1.5, -1.5, 0, 0, 0)");

    expect(result.areaScale).toBeCloseTo(2.25);
  });

  it("menghitung perubahan luas pada skala 50 persen", () => {
    const result = calculateRoomTransformation(0, 50);

    expect(result.determinant).toBeCloseTo(0.25);
    expect(result.areaScale).toBeCloseTo(0.25);
  });

  it("menolak parameter yang tidak valid", () => {
    expect(() => calculateRoomTransformation(181, 100)).toThrow();

    expect(() => calculateRoomTransformation(0, 151)).toThrow();

    expect(() => calculateRoomTransformation(NaN, 100)).toThrow();

    expect(() => calculateRoomTransformation(0, 50.5)).toThrow();
  });
});
