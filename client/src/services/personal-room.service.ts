import { apiGet } from "@/services/api";

import type { RoomDecoration } from "@/types/personal-room";

const BASE_URL = "/api/personal-room";

export const personalRoomService = {
  getCatalog() {
    return apiGet<RoomDecoration[]>(`${BASE_URL}/catalog`);
  },
};
