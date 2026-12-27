import type { NarrativeState, StateJourneySummary } from "@afterhours/matrix";

import type { StoryStep } from "@/types/story-session";

interface CollectionStory {
  id: number;
  slug: string;
  title: string;
}

export interface ActiveJourney {
  sessionId: number;
  story: CollectionStory;
  runNumber: number;
  stepCount: number;
  currentNodeTitle: string;
}

export interface CompletedJourney {
  endingId: number;
  sessionId: number;
  story: CollectionStory;
  runNumber: number;
  stepCount: number;

  ending: {
    nodeKey: string;
    title: string;
  };

  finalState: NarrativeState;
}

export interface CompletedJourneyDetail extends CompletedJourney {
  history: StoryStep[];
  matrixSummary: StateJourneySummary;
}

export interface StoryCollectionResponse {
  activeJourneys: ActiveJourney[];
  completedJourneys: CompletedJourney[];
  nextCursor: number | null;
}

export interface CompletedJourneyResponse {
  journey: CompletedJourneyDetail;
}
