import { apiPost } from "@/services/api";

import type { EmotionVector, DiscoveryResult } from "@afterhours/matrix";

export const discoveryService = {
  discover(emotion: EmotionVector): Promise<DiscoveryResult> {
    return apiPost<DiscoveryResult>("/api/discovery/stories", { emotion });
  },
};
