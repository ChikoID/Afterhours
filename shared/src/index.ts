export type {
  Matrix,
  MatrixShape,
  Matrix2x2,
  TransformationParams,
  TransformationMatrices,
} from "./types/matrix.js";

export {
  getMatrixShape,
  addMatrices,
  multiplyMatrices,
  transposeMatrix,
} from "./matrix/operations.js";

export {
  createScalingMatrix,
  createRotationMatrix,
  createShearMatrix,
  composeTransformation,
  applyTransformation,
} from "./matrix/transformation.js";

export {
  determinant2x2,
  calculateAreaScale,
  calculateTransformedArea,
} from "./matrix/determinant.js";
