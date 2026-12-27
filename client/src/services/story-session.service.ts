import { apiGet, apiPost } from "@/services/api";

import type {
  StorySessionResponse,
  UpdatedStorySessionResponse,
} from "@/types/story-session";

import type {
  StoryCollectionResponse,
  CompletedJourneyResponse,
} from "@/types/story-collection";

const BASE_URL = "/api/story-sessions";

export const storySessionService = {
  getByStory(slug: string) {
    return apiGet<StorySessionResponse>(
      `${BASE_URL}/by-story/${encodeURIComponent(slug)}`,
    );
  },

  start(slug: string) {
    return apiPost<UpdatedStorySessionResponse>(`${BASE_URL}/start`, { slug });
  },

  choose(sessionId: number, choiceId: number, expectedRevision: number) {
    return apiPost<UpdatedStorySessionResponse>(
      `${BASE_URL}/${sessionId}/choose`,
      {
        choiceId,
        expectedRevision,
      },
    );
  },

  restart(sessionId: number, expectedRevision: number) {
    return apiPost<UpdatedStorySessionResponse>(
      `${BASE_URL}/${sessionId}/restart`,
      { expectedRevision },
    );
  },

  getCollection(beforeId?: number) {
    const query = beforeId === undefined ? "" : `?beforeId=${beforeId}`;

    return apiGet<StoryCollectionResponse>(`${BASE_URL}/collection${query}`);
  },

  getCompletedJourney(endingId: number) {
    return apiGet<CompletedJourneyResponse>(
      `${BASE_URL}/collection/${endingId}`,
    );
  },
};
