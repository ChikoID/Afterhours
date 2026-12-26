import type {
  Matrix,
  TransformationParams,
  TransformationMatrices,
} from "./matrix.js";

export type LanternTransformationResult = {
  params: TransformationParams;
  matrices: TransformationMatrices;
  originalPoints: Matrix;
  transformedPoints: Matrix;
  determinant: number;
  areaScale: number;
  originalArea: number;
  transformedArea: number;
};
