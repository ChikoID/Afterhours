import { apiGet, apiPost, apiDelete } from "@/services/api";

import type {
  CollectionPage,
  InteractionStatus,
  PersonalMemory,
  ReceivedSupport,
  SupportKind,
} from "@/types/interaction";

const BASE_URL = "/api/interactions";

function cursorQuery(cursor: number | null) {
  return cursor === null ? "" : `?beforeId=${cursor}`;
}

export const interactionService = {
  getStatus(storyId: number) {
    return apiGet<InteractionStatus>(`${BASE_URL}/stories/${storyId}`);
  },

  saveMemory(storyId: number) {
    return apiPost<{ saved: boolean }>(
      `${BASE_URL}/stories/${storyId}/memory`,
      {},
    );
  },

  removeMemory(storyId: number) {
    return apiDelete<{ saved: boolean }>(
      `${BASE_URL}/stories/${storyId}/memory`,
    );
  },

  sendSupport(storyId: number, kind: SupportKind) {
    return apiPost<{ supportKind: SupportKind }>(
      `${BASE_URL}/stories/${storyId}/support`,
      { kind },
    );
  },

  getMemories(cursor: number | null = null) {
    return apiGet<CollectionPage<PersonalMemory>>(
      `${BASE_URL}/memories${cursorQuery(cursor)}`,
    );
  },

  getReceived(cursor: number | null = null) {
    return apiGet<CollectionPage<ReceivedSupport>>(
      `${BASE_URL}/received${cursorQuery(cursor)}`,
    );
  },
};
