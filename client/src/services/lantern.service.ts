import { apiGet, apiPost } from "@/services/api";

import type {
  LanternPage,
  OwnedLantern,
  ReportReason,
  EmotionalDiscoveryInput,
  EmotionalDiscoveryResult,
} from "@/types/lantern-lake";

const BASE_URL = "/api/lanterns";

export const lanternService = {
  getAll(page = 1) {
    return apiGet<LanternPage>(`${BASE_URL}?page=${page}`);
  },

  getMine(page = 1) {
    return apiGet<LanternPage<OwnedLantern>>(`${BASE_URL}/mine?page=${page}`);
  },

  release(id: number) {
    return apiPost<{ id: number }>(`${BASE_URL}/${id}/release`, {});
  },

  withdraw(id: number) {
    return apiPost<{ id: number }>(`${BASE_URL}/${id}/withdraw`, {});
  },

  report(id: number, reason: ReportReason) {
    return apiPost<{ id: number }>(`${BASE_URL}/${id}/report`, { reason });
  },

  discover(input: EmotionalDiscoveryInput) {
    return apiPost<EmotionalDiscoveryResult>(`${BASE_URL}/discover`, input);
  },
};
