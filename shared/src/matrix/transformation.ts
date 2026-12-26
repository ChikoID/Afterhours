import type {
  Matrix,
  Matrix2x2,
  TransformationParams,
  TransformationMatrices,
} from "../types/matrix.js";

import { getMatrixShape, multiplyMatrices } from "./operations.js";

/**
 * Validasi parameter transformasi.
 */
function validateNumber(value: number, name: string): void {
  if (!Number.isFinite(value)) {
    throw new Error(`${name} harus berupa angka finite`);
  }
}

/**
 * Mengubah matriks umum menjadi matriks 2x2.
 */
function toMatrix2x2(matrix: Matrix): Matrix2x2 {
  const { rows, cols } = getMatrixShape(matrix);

  if (rows !== 2 || cols !== 2) {
    throw new Error("Matriks transformasi harus berukuran 2x2");
  }

  return [
    [matrix[0][0], matrix[0][1]],
    [matrix[1][0], matrix[1][1]],
  ];
}

/**
 * Matriks scaling.
 */
export function createScalingMatrix(scaleX: number, scaleY: number): Matrix2x2 {
  validateNumber(scaleX, "scaleX");
  validateNumber(scaleY, "scaleY");

  return [
    [scaleX, 0],
    [0, scaleY],
  ];
}

/**
 * Matriks rotasi.
 */
export function createRotationMatrix(degrees: number): Matrix2x2 {
  validateNumber(degrees, "rotationDegrees");

  const radians = degrees * (Math.PI / 180);

  const cos = Math.cos(radians);
  const sin = Math.sin(radians);

  return [
    [cos, -sin],
    [sin, cos],
  ];
}

/**
 * Matriks shear horizontal.
 */
export function createShearMatrix(shearX: number): Matrix2x2 {
  validateNumber(shearX, "shearX");

  return [
    [1, shearX],
    [0, 1],
  ];
}

/**
 * Menggabungkan transformasi:
 *
 * T = R × H × S
 */
export function composeTransformation(
  params: TransformationParams,
): TransformationMatrices {
  const scaling = createScalingMatrix(params.scaleX, params.scaleY);

  const rotation = createRotationMatrix(params.rotationDegrees);

  const shear = createShearMatrix(params.shearX);

  const combined = toMatrix2x2(
    multiplyMatrices(rotation, multiplyMatrices(shear, scaling)),
  );

  return {
    scaling,
    rotation,
    shear,
    combined,
  };
}

/**
 * Menerapkan matriks transformasi
 * pada koordinat objek 2D.
 *
 * P baru = T × P awal
 */
export function applyTransformation(
  transformation: Matrix,
  points: Matrix,
): number[][] {
  const transformShape = getMatrixShape(transformation);

  const pointShape = getMatrixShape(points);

  if (transformShape.rows !== 2 || transformShape.cols !== 2) {
    throw new Error("Matriks transformasi harus berukuran 2x2");
  }

  if (pointShape.rows !== 2) {
    throw new Error("Koordinat objek harus berbentuk matriks 2xn");
  }

  return multiplyMatrices(transformation, points);
}
