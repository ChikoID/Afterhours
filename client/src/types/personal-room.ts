import type { RoomResourceVector } from "@afterhours/matrix";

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
