import { describe, expect, it } from "vitest";

import {
  isNarrativeState,
  isStateTransitionMatrix,
  applyStateTransition,
  applyStateTransitions,
  getColumnSums,
  type NarrativeState,
  type StateTransitionMatrix,
} from "../src/index.js";

const initialState: NarrativeState = [0.5, 0.3, 0.2];

const reflection: StateTransitionMatrix = [
  [0.8, 0.3, 0.3],
  [0.1, 0.6, 0.1],
  [0.1, 0.1, 0.6],
];

const connection: StateTransitionMatrix = [
  [0.6, 0.1, 0.2],
  [0.3, 0.8, 0.3],
  [0.1, 0.1, 0.5],
];

const identity: StateTransitionMatrix = [
  [1, 0, 0],
  [0, 1, 0],
  [0, 0, 1],
];

describe("State Transition Matrix Engine", () => {
  it("accepts a valid narrative state", () => {
    expect(isNarrativeState(initialState)).toBe(true);
  });

  it("rejects invalid narrative states", () => {
    const invalidStates = [
      [0.5, 0.5],
      [0.5, 0.3, 0.1],
      [-0.1, 0.6, 0.5],
      [Infinity, 0, 0],
      ["0.5", 0.3, 0.2],
    ];

    invalidStates.forEach((state) => {
      expect(isNarrativeState(state)).toBe(false);
    });
  });

  it("rejects a zero narrative state", () => {
    expect(isNarrativeState([0, 0, 0])).toBe(false);
  });

  it("accepts a column-stochastic matrix", () => {
    expect(isStateTransitionMatrix(reflection)).toBe(true);

    getColumnSums(reflection).forEach((value) => {
      expect(value).toBeCloseTo(1);
    });
  });

  it("rejects a non-column-stochastic matrix", () => {
    expect(
      isStateTransitionMatrix([
        [0.7, 0.2, 0.1],
        [0.6, 0.3, 0.1],
        [0.1, 0.2, 0.7],
      ]),
    ).toBe(false);
  });

  it("rejects invalid matrix values and dimensions", () => {
    const invalidMatrices = [
      [
        [1, 0],
        [0, 1],
      ],
      [
        [1.1, 0, 0],
        [-0.1, 1, 0],
        [0, 0, 1],
      ],
      [
        [NaN, 0, 0],
        [0, 1, 0],
        [0, 0, 1],
      ],
    ];

    invalidMatrices.forEach((matrix) => {
      expect(isStateTransitionMatrix(matrix)).toBe(false);
    });
  });

  it("preserves state with an identity matrix", () => {
    const result = applyStateTransition(initialState, identity);

    result.nextState.forEach((value, index) => {
      expect(value).toBeCloseTo(initialState[index], 10);
    });
  });

  it("calculates the expected reflection transition", () => {
    const result = applyStateTransition(initialState, reflection);

    expect(result.nextState[0]).toBeCloseTo(0.55);

    expect(result.nextState[1]).toBeCloseTo(0.25);

    expect(result.nextState[2]).toBeCloseTo(0.2);
  });

  it("calculates individual contributions", () => {
    const result = applyStateTransition(initialState, reflection);

    expect(result.contributions[0][0]).toBeCloseTo(0.4);

    expect(result.contributions[0][1]).toBeCloseTo(0.09);

    expect(result.contributions[0][2]).toBeCloseTo(0.06);
  });

  it("applies multiple transitions in order", () => {
    const result = applyStateTransitions(initialState, [
      reflection,
      connection,
    ]);

    expect(result.transitions).toHaveLength(2);

    expect(result.finalState[0]).toBeCloseTo(0.395);

    expect(result.finalState[1]).toBeCloseTo(0.425);

    expect(result.finalState[2]).toBeCloseTo(0.18);
  });

  it("preserves state validity after repeated transitions", () => {
    const matrices = Array.from({ length: 100 }, (_, index) =>
      index % 2 === 0 ? reflection : connection,
    );

    const result = applyStateTransitions(initialState, matrices);

    expect(isNarrativeState(result.finalState)).toBe(true);

    expect(
      result.finalState.reduce((sum, value) => sum + value, 0),
    ).toBeCloseTo(1, 10);
  });

  it("does not mutate the original inputs", () => {
    const beforeState = JSON.stringify(initialState);

    const beforeMatrix = JSON.stringify(reflection);

    applyStateTransition(initialState, reflection);

    expect(JSON.stringify(initialState)).toBe(beforeState);

    expect(JSON.stringify(reflection)).toBe(beforeMatrix);
  });

  it("throws when a transition receives invalid input", () => {
    expect(() => applyStateTransition([0, 0, 0], reflection)).toThrow(
      RangeError,
    );
  });
});
