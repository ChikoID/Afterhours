import type { RowDataPacket } from "mysql2";

import { pool } from "../config/database.js";

import type {
  RoomDecoration,
  RoomDecorationCategory,
} from "../types/personal-room.js";

export interface RoomDecorationRow extends RowDataPacket {
  id: number;

  slug: string;

  name: string;

  description: string;

  category: RoomDecorationCategory;

  price_stardust: number;
  price_moonlight: number;
  price_warmth: number;

  production_stardust: number;
  production_moonlight: number;
  production_warmth: number;

  is_starter: number | boolean;

  sort_order: number;
}

export function mapRoomDecoration(row: RoomDecorationRow): RoomDecoration {
  return {
    id: row.id,

    slug: row.slug,

    name: row.name,

    description: row.description,

    category: row.category,

    price: [row.price_stardust, row.price_moonlight, row.price_warmth],

    production: [
      row.production_stardust,
      row.production_moonlight,
      row.production_warmth,
    ],

    isStarter: Boolean(row.is_starter),

    sortOrder: row.sort_order,
  };
}

/**
 * Retrieve the active decoration catalog.
 */
export async function findRoomDecorations(): Promise<RoomDecoration[]> {
  const [rows] = await pool.execute<RoomDecorationRow[]>(
    `
      SELECT
        id,
        slug,
        name,
        description,
        category,

        price_stardust,
        price_moonlight,
        price_warmth,

        production_stardust,
        production_moonlight,
        production_warmth,

        is_starter,
        sort_order

      FROM room_decorations

      WHERE is_active = TRUE

      ORDER BY sort_order ASC, id ASC
    `,
  );

  return rows.map(mapRoomDecoration);
}
