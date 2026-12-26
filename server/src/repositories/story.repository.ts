import type { RowDataPacket } from "mysql2";
import type { EmotionCandidate } from "@afterhours/matrix";
import { pool } from "../config/database.js";

interface StoryRow extends RowDataPacket {
  id: number;
  title: string | null;
  preview: string;
  sadness: number;
  anxiety: number;
  hope: number;
  calmness: number;
}

type PublicStoryCandidate = EmotionCandidate & {
  title: string | null;
  preview: string;
};

export async function getPublicStoryCandidates(): Promise<
  PublicStoryCandidate[]
> {
  const [rows] = await pool.query<StoryRow[]>(`
    SELECT
      s.id,
      s.title,
      LEFT(s.content, 160) AS preview,
      e.sadness,
      e.anxiety,
      e.hope,
      e.calmness
    FROM stories AS s
    INNER JOIN story_emotions AS e
      ON s.id = e.story_id
    WHERE s.visibility = 'public'
    ORDER BY s.created_at DESC, s.id DESC
    LIMIT 200
  `);

  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    preview: row.preview,

    emotion: [
      Number(row.sadness),
      Number(row.anxiety),
      Number(row.hope),
      Number(row.calmness),
    ],
  }));
}
