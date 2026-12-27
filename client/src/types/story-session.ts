import type {
  NarrativeState,
  StateJourneySummary,
  StateTransitionMatrix,
} from "@afterhours/matrix";

export type StorySessionStatus = "in_progress" | "completed";

export interface ActiveStoryNode {
  nodeKey: string;
  title: string;
  narrative: string;
  isEnding: boolean;
}

export interface ActiveStoryChoice {
  id: number;
  label: string;
}

export interface StoryStep {
  stepNumber: number;
  choiceId: number;
  choiceLabel: string;

  fromNodeKey: string;
  toNodeKey: string;
  toNodeTitle: string;

  stateBefore: NarrativeState;
  stateAfter: NarrativeState;

  matrix: StateTransitionMatrix;
  isEnding: boolean;
}

export interface StorySession {
  id: number;

  story: {
    id: number;
    slug: string;
    title: string;
  };

  status: StorySessionStatus;

  runNumber: number;
  revision: number;
  stepCount: number;

  state: NarrativeState;

  currentNode: ActiveStoryNode;
  choices: ActiveStoryChoice[];

  history: StoryStep[];
  matrixSummary: StateJourneySummary;
}

export interface StorySessionResponse {
  session: StorySession | null;
}

export interface UpdatedStorySessionResponse {
  session: StorySession;
}
