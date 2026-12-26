import { apiGet, apiPost, apiPut, apiDelete } from "@/services/api";

import type {
  StoryInput,
  StoryResponse,
  StoryListResponse,
} from "@/types/story";

const ENDPOINT = "/api/stories";

export const storyService = {
  getAll(beforeId?: number) {
    const path =
      beforeId === undefined ? ENDPOINT : `${ENDPOINT}?before=${beforeId}`;

    return apiGet<StoryListResponse>(path);
  },

  getById(storyId: number) {
    return apiGet<StoryResponse>(`${ENDPOINT}/${storyId}`);
  },

  create(input: StoryInput) {
    return apiPost<StoryResponse>(ENDPOINT, input);
  },

  update(storyId: number, input: StoryInput) {
    return apiPut<StoryResponse>(`${ENDPOINT}/${storyId}`, input);
  },

  remove(storyId: number) {
    return apiDelete<null>(`${ENDPOINT}/${storyId}`);
  },
};
