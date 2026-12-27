import { multiplyMatrices } from "./operations.js";

export const NARRATIVE_STATE_LABELS = [
  "Reflection",
  "Connection",
  "Rest",
] as const;

export type NarrativeState = [number, number, number];

export type StateTransitionMatrix = [
  [number, number, number],
  [number, number, number],
  [number, number, number],
];

export interface StateTransitionResult {
  previousState: NarrativeState;
  matrix: StateTransitionMatrix;

  rawNextState: NarrativeState;
  nextState: NarrativeState;

  columnSums: NarrativeState;
  contributions: StateTransitionMatrix;

  previousSum: number;
  rawSum: number;
  nextSum: number;
}

export interface StateTransitionSequenceResult {
  initialState: NarrativeState;
  transitions: StateTransitionResult[];
  finalState: NarrativeState;
}

const EPSILON = 1e-9;

const INDICES = [0, 1, 2] as const;

function isUnitInterval(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isFinite(value) &&
    value >= 0 &&
    value <= 1
  );
}

function isTriple(value: unknown): value is NarrativeState {
  return (
    Array.isArray(value) &&
    value.length === 3 &&
    INDICES.every((index) => isUnitInterval(value[index]))
  );
}

function sum(values: readonly number[]) {
  return values.reduce((total, value) => total + value, 0);
}

function isApproximatelyOne(value: number) {
  return Math.abs(value - 1) <= EPSILON;
}

export function isNarrativeState(value: unknown): value is NarrativeState {
  return isTriple(value) && isApproximatelyOne(sum(value));
}

export function getColumnSums(matrix: StateTransitionMatrix): NarrativeState {
  return [
    matrix[0][0] + matrix[1][0] + matrix[2][0],

    matrix[0][1] + matrix[1][1] + matrix[2][1],

    matrix[0][2] + matrix[1][2] + matrix[2][2],
  ];
}

export function isStateTransitionMatrix(
  value: unknown,
): value is StateTransitionMatrix {
  if (
    !Array.isArray(value) ||
    value.length !== 3 ||
    !INDICES.every((index) => isTriple(value[index]))
  ) {
    return false;
  }

  const matrix = value as StateTransitionMatrix;

  return getColumnSums(matrix).every(isApproximatelyOne);
}

export function applyStateTransition(
  state: NarrativeState,
  matrix: StateTransitionMatrix,
): StateTransitionResult {
  if (!isNarrativeState(state)) {
    throw new RangeError("Invalid narrative state.");
  }

  if (!isStateTransitionMatrix(matrix)) {
    throw new RangeError("Invalid state transition matrix.");
  }

  const stateColumn = state.map((value) => [value]);

  const output = multiplyMatrices(matrix, stateColumn);

  const rawNextState: NarrativeState = [
    output[0][0],
    output[1][0],
    output[2][0],
  ];

  const rawSum = sum(rawNextState);

  // Correct numerical drift caused by
  // floating-point arithmetic.
  const nextState: NarrativeState = [
    rawNextState[0] / rawSum,
    rawNextState[1] / rawSum,
    rawNextState[2] / rawSum,
  ];

  const contributions = matrix.map((row) =>
    row.map((coefficient, index) => coefficient * state[index]),
  ) as StateTransitionMatrix;

  const matrixCopy = matrix.map((row) => [...row]) as StateTransitionMatrix;

  return {
    previousState: [...state],

    matrix: matrixCopy,

    rawNextState,
    nextState,

    columnSums: getColumnSums(matrix),
    contributions,

    previousSum: sum(state),
    rawSum,
    nextSum: sum(nextState),
  };
}

export function applyStateTransitions(
  initialState: NarrativeState,
  matrices: StateTransitionMatrix[],
): StateTransitionSequenceResult {
  if (!isNarrativeState(initialState)) {
    throw new RangeError("Invalid initial narrative state.");
  }

  let current: NarrativeState = [...initialState];

  const transitions: StateTransitionResult[] = [];

  for (const matrix of matrices) {
    const result = applyStateTransition(current, matrix);

    transitions.push(result);

    current = result.nextState;
  }

  return {
    initialState: [...initialState],
    transitions,
    finalState: [...current],
  };
}
