import type { RowDataPacket } from "mysql2";

import { pool } from "../config/database.js";

interface SquareTopicRow extends RowDataPacket {
  id: number;
  slug: string;
  name: string;
  description: string;
}

export interface SquareTopic {
  id: number;
  slug: string;
  name: string;
  description: string;
}

function mapTopic(row: SquareTopicRow): SquareTopic {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: row.description,
  };
}

export async function findSquareTopics(): Promise<SquareTopic[]> {
  const [rows] = await pool.execute<SquareTopicRow[]>(
    `
      SELECT
        id,
        slug,
        name,
        description
      FROM square_topics
      WHERE is_active = TRUE
      ORDER BY sort_order ASC, id ASC
      LIMIT 50
    `,
  );

  return rows.map(mapTopic);
}
