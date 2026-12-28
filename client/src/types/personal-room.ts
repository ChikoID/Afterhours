import type {
  RoomProductionResult,
  RoomResourceVector,
  RoomSettlementResult,
} from "@afterhours/matrix";

export type {
  RoomResourceVector,
  RoomProductionResult,
  RoomIdleProductionResult,
  RoomProductionPreviewInput,
  RoomProductionPreviewResult,
} from "@afterhours/matrix";

export type RoomDecorationCategory =
  | "lighting"
  | "plant"
  | "furniture"
  | "accessory";

export interface RoomDecoration {
  id: number;
  slug: string;
  name: string;
  description: string;
  category: RoomDecorationCategory;
  price: RoomResourceVector;
  production: RoomResourceVector;
  isStarter: boolean;
  sortOrder: number;
}

export interface RoomInventoryItem {
  decoration: RoomDecoration;
  isActive: boolean;
}

export interface RoomPlacement {
  decorationId: number;
  gridX: number;
  gridY: number;
  rotationDegrees: number;
  scalePercent: number;
}

export interface PersonalRoom {
  balance: RoomResourceVector;
  revision: number;
  lastSettledAt: string;
  inventory: RoomInventoryItem[];
  placements: RoomPlacement[];
  productionPerMinute: RoomResourceVector;
}

export interface RoomRevisionInput {
  expectedRevision: number;
}

export interface UnlockRoomDecorationInput extends RoomRevisionInput {
  decorationId: number;
}

export interface UpsertRoomPlacementInput extends RoomRevisionInput {
  gridX: number;
  gridY: number;
  rotationDegrees: number;
  scalePercent: number;
}

export interface RoomIdleStatus {
  revision: number;
  production: RoomProductionResult;
  settlement: RoomSettlementResult;
}
