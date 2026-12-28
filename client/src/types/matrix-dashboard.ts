export type MatrixModuleId =
  | "emotion"
  | "transformation"
  | "similarity"
  | "state-transition"
  | "perspective"
  | "production";

export interface MatrixModule {
  id: MatrixModuleId;
  title: string;
  location: string;
  concept: string;
  description: string;
  formula: string;
  path: string;
}

export type CoreMatrixModuleId =
  | "emotion"
  | "transformation"
  | "similarity"
  | "state-transition"
  | "perspective";
