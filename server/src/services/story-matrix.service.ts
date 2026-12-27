import { summarizeStateJourney } from "@afterhours/matrix";

import type {
  NarrativeState,
  StateJourneyStep,
  StateJourneySummary,
} from "@afterhours/matrix";

interface StoryMatrixSession {
  state: NarrativeState;
  stepCount: number;
  history: StateJourneyStep[];
}

export function withStoryMatrixSummary<T extends StoryMatrixSession>(
  session: T,
): T & { matrixSummary: StateJourneySummary } {
  const matrixSummary = summarizeStateJourney(
    session.state,
    session.stepCount,
    session.history,
  );

  return {
    ...session,
    matrixSummary,
  };
}
