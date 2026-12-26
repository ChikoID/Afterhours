import type { ResultSetHeader, RowDataPacket } from "mysql2";

import type { EmotionVector } from "@afterhours/matrix";
import { pool } from "../config/database.js";

const PAGE_SIZE = 6;

export type ReportReason = "privacy" | "harassment" | "unsafe" | "other";

interface LanternRow extends RowDataPacket {
  id: number;
  title: string;
  content: string;
  sadness: string | number;
  anxiety: string | number;
  hope: string | number;
  calmness: string | number;
  moderation_status: "visible" | "hidden";
}

interface CountRow extends RowDataPacket {
  total: number;
}

function mapLantern(row: LanternRow) {
  const emotions: EmotionVector = [
    Number(row.sadness),
    Number(row.anxiety),
    Number(row.hope),
    Number(row.calmness),
  ];

  return {
    id: row.id,
    title: row.title,
    content: row.content,
    emotions,
  };
}

export async function findLanterns(requestedPage = 1, ownerId?: number) {
  const isOwner = ownerId !== undefined;

  const where = `
    s.visibility = 'public'
    AND s.published_at IS NOT NULL
    ${isOwner ? "AND s.user_id = ?" : "AND s.moderation_status = 'visible'"}
  `;

  const params = isOwner ? [ownerId] : [];

  const [counts] = await pool.execute<CountRow[]>(
    `
      SELECT COUNT(*) AS total
      FROM stories s
      INNER JOIN story_emotions e
        ON e.story_id = s.id
      WHERE ${where}
    `,
    params,
  );

  const total = Number(counts[0]?.total ?? 0);

  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const page = Math.min(Math.max(requestedPage, 1), pageCount);

  const offset = (page - 1) * PAGE_SIZE;

  const [rows] = await pool.execute<LanternRow[]>(
    `
      SELECT
        s.id,
        s.title,
        s.content,
        s.moderation_status,
        e.sadness,
        e.anxiety,
        e.hope,
        e.calmness
      FROM stories s
      INNER JOIN story_emotions e
        ON e.story_id = s.id
      WHERE ${where}
      ORDER BY s.published_at DESC, s.id DESC
      LIMIT ${PAGE_SIZE}
      OFFSET ${offset}
    `,
    params,
  );

  return {
    stories: rows.map((row) =>
      isOwner
        ? {
            ...mapLantern(row),
            moderationStatus: row.moderation_status,
          }
        : mapLantern(row),
    ),
    page,
    pageCount,
    total,
  };
}

export async function releaseLantern(userId: number, storyId: number) {
  const [result] = await pool.execute<ResultSetHeader>(
    `
        UPDATE stories s
        INNER JOIN story_emotions e
          ON e.story_id = s.id
        SET
          s.visibility = 'public',
          s.published_at = UTC_TIMESTAMP()
        WHERE s.id = ?
          AND s.user_id = ?
          AND s.visibility = 'private'
          AND s.moderation_status = 'visible'
      `,
    [storyId, userId],
  );

  return result.affectedRows === 1;
}

export async function withdrawLantern(userId: number, storyId: number) {
  const [result] = await pool.execute<ResultSetHeader>(
    `
        UPDATE stories
        SET
          visibility = 'private',
          published_at = NULL
        WHERE id = ?
          AND user_id = ?
          AND visibility = 'public'
      `,
    [storyId, userId],
  );

  return result.affectedRows === 1;
}

export async function reportLantern(
  reporterId: number,
  storyId: number,
  reason: ReportReason,
) {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [result] = await connection.execute<ResultSetHeader>(
      `
          UPDATE stories
          SET moderation_status = 'hidden'
          WHERE id = ?
            AND user_id <> ?
            AND visibility = 'public'
            AND moderation_status = 'visible'
            AND published_at IS NOT NULL
        `,
      [storyId, reporterId],
    );

    if (result.affectedRows !== 1) {
      await connection.rollback();
      return false;
    }

    await connection.execute(
      `
        INSERT INTO story_reports (
          story_id,
          reporter_id,
          reason
        )
        VALUES (?, ?, ?)
        ON DUPLICATE KEY UPDATE
          reason = ?
      `,
      [storyId, reporterId, reason, reason],
    );

    await connection.commit();

    return true;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

const DISCOVERY_CANDIDATE_LIMIT = 200;

export type DiscoveryCandidate = ReturnType<typeof mapLantern>;

export async function findDiscoveryCandidates(
  userId: number,
  excludeId: number | null = null,
): Promise<DiscoveryCandidate[]> {
  const [rows] = await pool.execute<LanternRow[]>(
    `
      SELECT
        s.id,
        s.title,
        s.content,
        s.moderation_status,
        e.sadness,
        e.anxiety,
        e.hope,
        e.calmness
      FROM stories s
      INNER JOIN story_emotions e
        ON e.story_id = s.id
      WHERE s.visibility = 'public'
        AND s.moderation_status = 'visible'
        AND s.published_at IS NOT NULL
        AND s.user_id <> ?
        AND (? IS NULL OR s.id <> ?)
      ORDER BY s.published_at DESC, s.id DESC
      LIMIT ${DISCOVERY_CANDIDATE_LIMIT}
    `,
    [userId, excludeId, excludeId],
  );

  return rows.map(mapLantern);
}
