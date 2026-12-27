import { describe, expect, it } from "vitest";

import {
  parseStoredNarrativeState,
  parseStoredTransitionMatrix,
  parseStateLabInput,
  prepareStateLab,
} from "../src/services/state-transition.service.js";

const matrix = [
  [0.8, 0.3, 0.3],
  [0.1, 0.6, 0.1],
  [0.1, 0.1, 0.6],
];

describe("State Transition Service", () => {
  it("parses a stored JSON state", () => {
    expect(parseStoredNarrativeState("[0.5,0.3,0.2]")).toEqual([0.5, 0.3, 0.2]);
  });

  it("parses a stored JSON matrix", () => {
    expect(parseStoredTransitionMatrix(JSON.stringify(matrix))).toEqual(matrix);
  });

  it("rejects invalid stored matrices", () => {
    expect(() =>
      parseStoredTransitionMatrix([
        [1, 0, 0],
        [0, 0.5, 0],
        [0, 0, 1],
      ]),
    ).toThrow();
  });

  it("accepts valid simulation input", () => {
    expect(
      parseStateLabInput({
        choiceId: 1,
        state: [0.5, 0.3, 0.2],
      }),
    ).not.toBeNull();
  });

  it("rejects invalid choice IDs and state vectors", () => {
    const invalidInputs = [
      { choiceId: 0, state: [0.5, 0.3, 0.2] },
      { choiceId: "1", state: [0.5, 0.3, 0.2] },
      { choiceId: 1.5, state: [0.5, 0.3, 0.2] },
      { choiceId: 1, state: [0, 0, 0] },
      { choiceId: 1, state: [-1, 1, 1] },
    ];

    invalidInputs.forEach((input) => {
      expect(parseStateLabInput(input)).toBeNull();
    });
  });

  it("prepares a valid database story lab", () => {
    const result = prepareStateLab({
      slug: "the-last-cup",
      initialState: "[0.5,0.3,0.2]",
      choices: [
        {
          id: 1,
          label: "Open your notebook",
          matrix: JSON.stringify(matrix),
        },
      ],
    });

    expect(result.choices).toHaveLength(1);

    expect(result.initialState).toEqual([0.5, 0.3, 0.2]);
  });
});
