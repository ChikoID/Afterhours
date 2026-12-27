import { apiGet } from "@/services/api";

import type {
  InteractiveStory,
  InteractiveStoryPreview,
} from "@/types/interactive-story";

const BASE_URL = "/api/interactive-stories";

export const interactiveStoryService = {
  getAll() {
    return apiGet<InteractiveStory[]>(BASE_URL);
  },

  getPreview(slug: string) {
    return apiGet<InteractiveStoryPreview>(
      `${BASE_URL}/${encodeURIComponent(slug)}`,
    );
  },
};
