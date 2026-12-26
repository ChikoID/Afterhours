import { apiGet } from "./api";

import type { HealthStatus } from "../types/api";

export const healthService = {
  check(): Promise<HealthStatus> {
    return apiGet<HealthStatus>("/api/health");
  },
};
