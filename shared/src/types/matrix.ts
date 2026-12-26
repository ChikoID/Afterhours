export type Matrix = ReadonlyArray<ReadonlyArray<number>>;

export type MatrixShape = {
  rows: number;
  cols: number;
};

export type Matrix2x2 = readonly [
  readonly [number, number],
  readonly [number, number],
];

export type TransformationParams = {
  scaleX: number;
  scaleY: number;
  rotationDegrees: number;
  shearX: number;
};

export type TransformationMatrices = {
  scaling: Matrix2x2;
  rotation: Matrix2x2;
  shear: Matrix2x2;
  combined: Matrix2x2;
};
