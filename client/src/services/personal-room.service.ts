import { apiGet, apiPost, apiPut, apiDelete } from "@/services/api";

import type {
  RoomDecoration,
  PersonalRoom,
  RoomProductionPreviewInput,
  RoomProductionPreviewResult,
  RoomIdleStatus,
  RoomRevisionInput,
  UnlockRoomDecorationInput,
  UpsertRoomPlacementInput,
} from "@/types/personal-room";

const BASE_URL = "/api/personal-room";

export const personalRoomService = {
  getCatalog() {
    return apiGet<RoomDecoration[]>(BASE_URL + "/catalog");
  },

  previewProduction(input: RoomProductionPreviewInput) {
    return apiPost<RoomProductionPreviewResult>(
      BASE_URL + "/production/preview",
      input,
    );
  },

  getPendingProduction() {
    return apiGet<RoomIdleStatus>(
      BASE_URL + "/production/pending",
    );
  },

  collectResources(input: RoomRevisionInput) {
    return apiPost<PersonalRoom>(
      BASE_URL + "/production/collect",
      input,
    );
  },

  initialize() {
    return apiPost<PersonalRoom>(BASE_URL + "/initialize", {});
  },

  getRoom() {
    return apiGet<PersonalRoom>(BASE_URL + "/me");
  },

  unlockDecoration(input: UnlockRoomDecorationInput) {
    return apiPost<PersonalRoom>(BASE_URL + "/decorations/unlock", input);
  },

  upsertPlacement(decorationId: number, input: UpsertRoomPlacementInput) {
    return apiPut<PersonalRoom>(
      BASE_URL + "/placements/" + String(decorationId),
      input,
    );
  },

  removePlacement(decorationId: number, expectedRevision: number) {
    const query = new URLSearchParams({
      expectedRevision: String(expectedRevision),
    });

    return apiDelete<PersonalRoom>(
      BASE_URL + "/placements/" + String(decorationId) + "?" + query.toString(),
    );
  },
};
