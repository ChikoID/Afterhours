import {
  isNarrativeState,
  isStateTransitionMatrix,
  type NarrativeState,
  type StateTransitionMatrix,
} from "@afterhours/matrix";

import type { RawStoryStateLab } from "../repositories/interactive-story.repository.js";

export interface StateLabChoice {
  id: number;
  label: string;
  matrix: StateTransitionMatrix;
}

export interface StoryStateLab {
  slug: string;
  initialState: NarrativeState;
  choices: StateLabChoice[];
}

export interface StateLabInput {
  choiceId: number;
  state: NarrativeState;
}

function decodeStoredJson(value: unknown): unknown {
  return typeof value === "string" ? JSON.parse(value) : value;
}

export function parseStoredNarrativeState(value: unknown): NarrativeState {
  const decoded = decodeStoredJson(value);

  if (!isNarrativeState(decoded)) {
    throw new Error("Stored narrative state is invalid.");
  }

  return decoded;
}

export function parseStoredTransitionMatrix(
  value: unknown,
): StateTransitionMatrix {
  const decoded = decodeStoredJson(value);

  if (!isStateTransitionMatrix(decoded)) {
    throw new Error("Stored transition matrix is invalid.");
  }

  return decoded;
}

export function prepareStateLab(data: RawStoryStateLab): StoryStateLab {
  if (data.choices.length === 0) {
    throw new Error("Story has no opening choices.");
  }

  return {
    slug: data.slug,

    initialState: parseStoredNarrativeState(data.initialState),

    choices: data.choices.map((choice) => ({
      id: choice.id,
      label: choice.label,

      matrix: parseStoredTransitionMatrix(choice.matrix),
    })),
  };
}

export function parseStateLabInput(value: unknown): StateLabInput | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return null;
  }

  const input = value as Record<string, unknown>;

  if (
    typeof input.choiceId !== "number" ||
    !Number.isSafeInteger(input.choiceId) ||
    input.choiceId < 1 ||
    input.choiceId > 4294967295 ||
    !isNarrativeState(input.state)
  ) {
    return null;
  }

  return {
    choiceId: input.choiceId,
    state: input.state,
  };
}
