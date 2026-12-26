import { describe, expect, it } from "vitest";

import {
  getMatrixShape,
  addMatrices,
  multiplyMatrices,
  transposeMatrix,
} from "../src/matrix/operations.js";

describe("Matrix Operations", () => {
  it("menghasilkan ukuran matriks yang benar", () => {
    const matrix = [
      [1, 2, 3],
      [4, 5, 6],
    ];

    expect(getMatrixShape(matrix)).toEqual({
      rows: 2,
      cols: 3,
    });
  });

  it("menjumlahkan dua matriks", () => {
    const a = [
      [1, 2],
      [3, 4],
    ];

    const b = [
      [5, 6],
      [7, 8],
    ];

    expect(addMatrices(a, b)).toEqual([
      [6, 8],
      [10, 12],
    ]);
  });

  it("mengalikan dua matriks", () => {
    const a = [
      [2, 3],
      [1, 4],
    ];

    const b = [[5], [6]];

    expect(multiplyMatrices(a, b)).toEqual([[28], [29]]);
  });

  it("menghasilkan transpose matriks", () => {
    const matrix = [
      [1, 2, 3],
      [4, 5, 6],
    ];

    expect(transposeMatrix(matrix)).toEqual([
      [1, 4],
      [2, 5],
      [3, 6],
    ]);
  });

  it("menolak matriks kosong", () => {
    expect(() => getMatrixShape([])).toThrow();
  });

  it("menolak matriks tidak beraturan", () => {
    expect(() => getMatrixShape([[1, 2], [3]])).toThrow();
  });

  it("menolak perkalian dengan dimensi salah", () => {
    expect(() => multiplyMatrices([[1, 2]], [[1, 2]])).toThrow();
  });

  it("menolak elemen matriks tidak valid", () => {
    expect(() => getMatrixShape([[NaN, Infinity]])).toThrow();
  });

  it("menolak penjumlahan dengan ukuran berbeda", () => {
    expect(() => addMatrices([[1, 2]], [[3]])).toThrow();
  });

  it("tidak mengubah matriks input", () => {
    const a = [
      [1, 2],
      [3, 4],
    ];

    multiplyMatrices(a, [
      [1, 0],
      [0, 1],
    ]);

    expect(a).toEqual([
      [1, 2],
      [3, 4],
    ]);
  });
});
