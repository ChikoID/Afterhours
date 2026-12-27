import type {
  NarrativeState,
  StateTransitionMatrix,
  StateTransitionResult,
} from "@afterhours/matrix";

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

export interface StateLabResult extends StateTransitionResult {
  choiceId: number;
  choiceLabel: string;
}
