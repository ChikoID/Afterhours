import { multiplyMatrices } from "./operations.js";

import {
  applyStateTransition,
  isStateTransitionMatrix,
} from "./state-transition.js";

import type {
  NarrativeState,
  StateTransitionMatrix,
} from "./state-transition.js";

const EPSILON = 1e-9;

export interface StateJourneyStep {
  stepNumber: number;
  stateBefore: NarrativeState;
  stateAfter: NarrativeState;
  matrix: StateTransitionMatrix;
}

export interface StateJourneySummary {
  stepCount: number;
  initialState: NarrativeState;
  finalState: NarrativeState;
  composedMatrix: StateTransitionMatrix;
  calculatedFinalState: NarrativeState;
  maxDifference: number;
  historyMatches: boolean;
  compositionMatches: boolean;
  consistent: boolean;
}

export function createIdentityStateMatrix(): StateTransitionMatrix {
  return [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ];
}

export function composeStateTransitions(
  matrices: readonly StateTransitionMatrix[],
): StateTransitionMatrix {
  let composite = createIdentityStateMatrix();

  for (const matrix of matrices) {
    const product = multiplyMatrices(
      matrix.map((row) => [...row]),
      composite.map((row) => [...row]),
    );

    if (!isStateTransitionMatrix(product)) {
      throw new Error("Invalid composed state transition matrix.");
    }

    composite = product as StateTransitionMatrix;
  }

  return composite;
}

export function getStateDifference(
  first: NarrativeState,
  second: NarrativeState,
): number {
  return Math.max(
    Math.abs(first[0] - second[0]),
    Math.abs(first[1] - second[1]),
    Math.abs(first[2] - second[2]),
  );
}

export function summarizeStateJourney(
  finalState: NarrativeState,
  expectedStepCount: number,
  history: readonly StateJourneyStep[],
): StateJourneySummary {
  const initialState = history[0]?.stateBefore ?? finalState;

  const composedMatrix = composeStateTransitions(
    history.map((step) => step.matrix),
  );

  const calculation = applyStateTransition(initialState, composedMatrix);

  const calculatedFinalState = calculation.nextState;

  const maxDifference = getStateDifference(calculatedFinalState, finalState);

  let historyMatches = history.length === expectedStepCount;

  let previousState = initialState;

  history.forEach((step, index) => {
    const transition = applyStateTransition(step.stateBefore, step.matrix);

    const correctStepNumber = step.stepNumber === index + 1;

    const previousStateMatches =
      getStateDifference(previousState, step.stateBefore) <= EPSILON;

    const calculatedStateMatches =
      getStateDifference(transition.nextState, step.stateAfter) <= EPSILON;

    if (
      !correctStepNumber ||
      !previousStateMatches ||
      !calculatedStateMatches
    ) {
      historyMatches = false;
    }

    previousState = step.stateAfter;
  });

  if (getStateDifference(previousState, finalState) > EPSILON) {
    historyMatches = false;
  }

  const compositionMatches = maxDifference <= EPSILON;

  return {
    stepCount: history.length,
    initialState,
    finalState,
    composedMatrix,
    calculatedFinalState,
    maxDifference,
    historyMatches,
    compositionMatches,
    consistent: historyMatches && compositionMatches,
  };
}
