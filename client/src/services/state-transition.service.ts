import { apiGet, apiPost } from "@/services/api";

import type {
  StoryStateLab,
  StateLabInput,
  StateLabResult,
} from "@/types/state-transition";

const BASE_URL = "/api/interactive-stories";

export const stateTransitionService = {
  getLab(slug: string) {
    return apiGet<StoryStateLab>(
      `${BASE_URL}/${encodeURIComponent(slug)}/state-lab`,
    );
  },

  calculate(slug: string, input: StateLabInput) {
    return apiPost<StateLabResult>(
      `${BASE_URL}/${encodeURIComponent(slug)}/state-lab`,
      input,
    );
  },
};
