import type { RowDataPacket } from "mysql2";
import type { EmotionVector } from "@afterhours/matrix";

import { pool } from "../config/database.js";

export interface PublicStoryCandidate {
  id: number;
  title: string;
  preview: string;
  emotion: EmotionVector;
}

interface PublicStoryCandidateRow extends RowDataPacket {
  id: number;
  title: string;
  preview: string;
  sadness: number | string;
  anxiety: number | string;
  hope: number | string;
  calmness: number | string;
}

export async function getPublicStoryCandidates(): Promise<
  PublicStoryCandidate[]
> {
  try {
    const [rows] = await pool.query<PublicStoryCandidateRow[]>(`
      SELECT
        s.id,
        s.title,
        LEFT(s.content, 240) AS preview,
        COALESCE(e.sadness, 0) AS sadness,
        COALESCE(e.anxiety, 0) AS anxiety,
        COALESCE(e.hope, 0) AS hope,
        COALESCE(e.calmness, 0) AS calmness
      FROM stories AS s
      LEFT JOIN story_emotions AS e
        ON e.story_id = s.id
      WHERE s.visibility = 'public'
        AND s.moderation_status = 'visible'
        AND s.published_at IS NOT NULL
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
  } catch {
    throw new Error("Unable to load public discovery candidates.");
  }
}
