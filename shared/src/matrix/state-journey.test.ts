import { describe, expect, it } from "vitest";

import {
  composeStateTransitions,
  createIdentityStateMatrix,
  summarizeStateJourney,
} from "./state-journey.js";

import { applyStateTransition } from "./state-transition.js";

import type {
  NarrativeState,
  StateTransitionMatrix,
} from "./state-transition.js";

const INITIAL_STATE: NarrativeState = [0.5, 0.3, 0.2];

const REFLECTION_MATRIX: StateTransitionMatrix = [
  [0.8, 0.3, 0.3],
  [0.1, 0.6, 0.1],
  [0.1, 0.1, 0.6],
];

const CONNECTION_MATRIX: StateTransitionMatrix = [
  [0.6, 0.1, 0.2],
  [0.3, 0.8, 0.3],
  [0.1, 0.1, 0.5],
];

const stateOne = applyStateTransition(
  INITIAL_STATE,
  REFLECTION_MATRIX,
).nextState;

const stateTwo = applyStateTransition(stateOne, CONNECTION_MATRIX).nextState;

const history = [
  {
    stepNumber: 1,
    stateBefore: INITIAL_STATE,
    stateAfter: stateOne,
    matrix: REFLECTION_MATRIX,
  },
  {
    stepNumber: 2,
    stateBefore: stateOne,
    stateAfter: stateTwo,
    matrix: CONNECTION_MATRIX,
  },
];

describe("State Journey Engine", () => {
  it("returns identity when no choices exist", () => {
    expect(composeStateTransitions([])).toEqual(createIdentityStateMatrix());
  });

  it("preserves the initial state with zero steps", () => {
    const summary = summarizeStateJourney(INITIAL_STATE, 0, []);

    expect(summary.consistent).toBe(true);

    expect(summary.finalState).toEqual(INITIAL_STATE);

    expect(summary.stepCount).toBe(0);
  });

  it("composes matrices in chronological order", () => {
    const composite = composeStateTransitions([
      REFLECTION_MATRIX,
      CONNECTION_MATRIX,
    ]);

    const expected = [
      [0.51, 0.26, 0.31],
      [0.35, 0.6, 0.35],
      [0.14, 0.14, 0.34],
    ];

    composite.forEach((row, rowIndex) => {
      row.forEach((value, columnIndex) => {
        expect(value).toBeCloseTo(expected[rowIndex][columnIndex], 10);
      });
    });
  });

  it("matches sequential state transitions", () => {
    const summary = summarizeStateJourney(stateTwo, 2, history);

    expect(summary.consistent).toBe(true);
    expect(summary.historyMatches).toBe(true);
    expect(summary.compositionMatches).toBe(true);

    expect(summary.calculatedFinalState[0]).toBeCloseTo(0.395, 10);

    expect(summary.calculatedFinalState[1]).toBeCloseTo(0.425, 10);

    expect(summary.calculatedFinalState[2]).toBeCloseTo(0.18, 10);
  });

  it("detects a mismatched final state", () => {
    const summary = summarizeStateJourney([0.6, 0.2, 0.2], 2, history);

    expect(summary.consistent).toBe(false);
    expect(summary.compositionMatches).toBe(false);
  });

  it("detects an incomplete history", () => {
    const summary = summarizeStateJourney(stateTwo, 3, history);

    expect(summary.historyMatches).toBe(false);
    expect(summary.consistent).toBe(false);
  });

  it("detects an incorrect step number", () => {
    const summary = summarizeStateJourney(stateTwo, 2, [
      history[0],
      {
        ...history[1],
        stepNumber: 5,
      },
    ]);

    expect(summary.historyMatches).toBe(false);
    expect(summary.consistent).toBe(false);
  });
});
