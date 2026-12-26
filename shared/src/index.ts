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

export type {
  EmotionVector,
  RGB,
  EmotionColorResult,
} from "./types/emotion.js";

export {
  EMOTION_COLOR_MATRIX,
  NEUTRAL_COLOR,
  isEmotionVector,
  normalizeEmotion,
  calculateEmotionColor,
} from "./matrix/emotion.js";

export type { LanternTransformationResult } from "./types/lantern.js";

export {
  LANTERN_POINTS,
  LANTERN_AREA,
  isLanternTransformationParams,
  emotionToTransformation,
  calculateLanternTransformation,
} from "./matrix/lantern.js";

export type {
  Vector,
  SimilarityResult,
  EmotionCandidate,
  RankedEmotionCandidate,
  DiscoveryStory,
  DiscoveryResult,
} from "./types/similarity.js";

export {
  dotProduct,
  vectorMagnitude,
  calculateVectorSimilarity,
  cosineSimilarity,
  rankEmotionCandidates,
} from "./matrix/similarity.js";
