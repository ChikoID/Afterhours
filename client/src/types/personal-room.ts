/**
 * Resource vector order:
 * [Stardust, Moonlight, Warmth]
 */
export type RoomResourceVector = [
  stardust: number,
  moonlight: number,
  warmth: number,
];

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
