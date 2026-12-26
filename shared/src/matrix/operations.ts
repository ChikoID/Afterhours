import type { Matrix, MatrixShape } from "../types/matrix.js";

/**
 * Mendapatkan ukuran matriks sekaligus
 * memvalidasi seluruh elemen matriks.
 */
export function getMatrixShape(matrix: Matrix): MatrixShape {
  if (matrix.length === 0) {
    throw new Error("Matriks tidak boleh kosong");
  }

  const rows = matrix.length;
  const cols = matrix[0].length;

  if (cols === 0) {
    throw new Error("Matriks harus memiliki minimal satu kolom");
  }

  for (const row of matrix) {
    if (row.length !== cols) {
      throw new Error("Jumlah kolom setiap baris harus sama");
    }

    for (const value of row) {
      if (!Number.isFinite(value)) {
        throw new Error("Elemen matriks harus berupa angka finite");
      }
    }
  }

  return {
    rows,
    cols,
  };
}

/**
 * Penjumlahan dua matriks.
 */
export function addMatrices(a: Matrix, b: Matrix): number[][] {
  const shapeA = getMatrixShape(a);
  const shapeB = getMatrixShape(b);

  if (shapeA.rows !== shapeB.rows || shapeA.cols !== shapeB.cols) {
    throw new Error("Ukuran kedua matriks harus sama");
  }

  return a.map((row, i) => row.map((value, j) => value + b[i][j]));
}

/**
 * Perkalian dua matriks.
 */
export function multiplyMatrices(a: Matrix, b: Matrix): number[][] {
  const shapeA = getMatrixShape(a);
  const shapeB = getMatrixShape(b);

  if (shapeA.cols !== shapeB.rows) {
    throw new Error("Dimensi matriks tidak kompatibel untuk perkalian");
  }

  const result: number[][] = Array.from({ length: shapeA.rows }, () =>
    Array(shapeB.cols).fill(0),
  );

  for (let i = 0; i < shapeA.rows; i++) {
    for (let j = 0; j < shapeB.cols; j++) {
      for (let k = 0; k < shapeA.cols; k++) {
        result[i][j] += a[i][k] * b[k][j];
      }
    }
  }

  return result;
}

/**
 * Mengubah baris menjadi kolom,
 * dan kolom menjadi baris.
 */
export function transposeMatrix(matrix: Matrix): number[][] {
  const { rows, cols } = getMatrixShape(matrix);

  return Array.from({ length: cols }, (_, j) =>
    Array.from({ length: rows }, (_, i) => matrix[i][j]),
  );
}
