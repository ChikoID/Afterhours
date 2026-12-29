import type { Matrix } from "../types/matrix.js";
import { getMatrixShape } from "./operations.js";

export function determinant2x2(matrix: Matrix): number {
  const { rows, cols } = getMatrixShape(matrix);

  if (rows !== 2 || cols !== 2) {
    throw new Error("Determinan ini hanya mendukung matriks 2x2");
  }

  const a = matrix[0][0];
  const b = matrix[0][1];
  const c = matrix[1][0];
  const d = matrix[1][1];

  return a * d - b * c;
}

export function calculateAreaScale(matrix: Matrix): number {
  return Math.abs(determinant2x2(matrix));
}

export function calculateTransformedArea(
  matrix: Matrix,
  originalArea: number,
): number {
  if (!Number.isFinite(originalArea) || originalArea < 0) {
    throw new Error("Luas awal harus berupa angka nonnegatif");
  }

  return calculateAreaScale(matrix) * originalArea;
}
