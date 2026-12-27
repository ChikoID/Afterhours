import { apiGet } from "@/services/api";

import type { SquareTopic } from "@/types/square";

const BASE_URL = "/api/midnight-square";

export const squareService = {
  getTopics() {
    return apiGet<SquareTopic[]>(`${BASE_URL}/topics`);
  },
};
