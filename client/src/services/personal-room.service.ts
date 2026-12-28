import { apiGet, apiPost } from "@/services/api";

import type {
  RoomDecoration,
  RoomProductionPreviewInput,
  RoomProductionPreviewResult,
} from "@/types/personal-room";

const BASE_URL = "/api/personal-room";

export const personalRoomService = {
  getCatalog() {
    return apiGet<RoomDecoration[]>(`${BASE_URL}/catalog`);
  },

  previewProduction(input: RoomProductionPreviewInput) {
    return apiPost<RoomProductionPreviewResult>(
      `${BASE_URL}/production/preview`,
      input,
    );
  },
};
