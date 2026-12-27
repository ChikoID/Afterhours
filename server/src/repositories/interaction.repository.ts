import type { PoolConnection, RowDataPacket } from "mysql2/promise";
import type { EmotionVector } from "@afterhours/matrix";
import { pool } from "../config/database.js";

export const SUPPORT_KINDS = [
  "heard",
  "together",
  "warmth",
  "time",
  "peace",
] as const;

export type SupportKind = (typeof SUPPORT_KINDS)[number];

interface OwnerRow extends RowDataPacket {
  user_id: number;
}

interface SupportRow extends RowDataPacket {
  kind: SupportKind;
}

interface InteractionRow extends RowDataPacket {
  user_id: number;
  memory_id: number | null;
  kind: SupportKind | null;
}

interface MemoryRow extends RowDataPacket {
  memory_id: number;
  story_id: number;
  id: number | null;
  title: string | null;
  content: string | null;
  sadness: number | string | null;
  anxiety: number | string | null;
  hope: number | string | null;
  calmness: number | string | null;
}

interface ReceivedRow extends RowDataPacket {
  id: number;
  story_id: number;
  story_title: string;
  kind: SupportKind;
  created_at: Date | string;
}

const PAGE_SIZE = 20;

async function withPublicStory<T>(
  userId: number,
  storyId: number,
  action: (connection: PoolConnection, ownerId: number) => Promise<T>,
): Promise<T | null> {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [rows] = await connection.execute<OwnerRow[]>(
      `
          SELECT user_id
          FROM stories
          WHERE id = ?
            AND visibility = 'public'
            AND moderation_status = 'visible'
            AND published_at IS NOT NULL
          FOR UPDATE
        `,
      [storyId],
    );

    const ownerId = rows[0]?.user_id;

    if (ownerId === undefined || ownerId === userId) {
      await connection.rollback();
      return null;
    }

    const result = await action(connection, ownerId);

    await connection.commit();

    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function findInteractionStatus(userId: number, storyId: number) {
  const [rows] = await pool.execute<InteractionRow[]>(
    `
        SELECT
          s.user_id,
          m.id AS memory_id,
          r.kind
        FROM stories s
        LEFT JOIN story_memories m
          ON m.story_id = s.id
          AND m.user_id = ?
        LEFT JOIN story_supports r
          ON r.story_id = s.id
          AND r.sender_id = ?
        WHERE s.id = ?
          AND s.visibility = 'public'
          AND s.moderation_status = 'visible'
          AND s.published_at IS NOT NULL
      `,
    [userId, userId, storyId],
  );

  const row = rows[0];

  if (!row) return null;

  return {
    canInteract: row.user_id !== userId,
    saved: row.memory_id !== null,
    supportKind: row.kind,
  };
}

export function saveMemory(userId: number, storyId: number) {
  return withPublicStory(userId, storyId, async (connection) => {
    await connection.execute(
      `
          INSERT INTO story_memories (
            user_id,
            story_id
          )
          VALUES (?, ?)
          ON DUPLICATE KEY UPDATE id = id
        `,
      [userId, storyId],
    );

    return true;
  });
}

export async function removeMemory(userId: number, storyId: number) {
  await pool.execute(
    `
      DELETE FROM story_memories
      WHERE user_id = ?
        AND story_id = ?
    `,
    [userId, storyId],
  );
}

export function sendSupport(
  senderId: number,
  storyId: number,
  kind: SupportKind,
) {
  return withPublicStory(senderId, storyId, async (connection, ownerId) => {
    const [existing] = await connection.execute<SupportRow[]>(
      `
            SELECT kind
            FROM story_supports
            WHERE story_id = ?
              AND sender_id = ?
          `,
      [storyId, senderId],
    );

    if (existing[0]) {
      return {
        ownerId,
        kind: existing[0].kind,
        created: false,
      };
    }

    await connection.execute(
      `
          INSERT INTO story_supports (
            story_id,
            sender_id,
            kind
          )
          VALUES (?, ?, ?)
        `,
      [storyId, senderId, kind],
    );

    return {
      ownerId,
      kind,
      created: true,
    };
  });
}

export async function findMemories(
  userId: number,
  beforeId: number | null = null,
) {
  const [rows] = await pool.execute<MemoryRow[]>(
    `
        SELECT
          m.id AS memory_id,
          m.story_id,
          s.id,
          s.title,
          s.content,
          e.sadness,
          e.anxiety,
          e.hope,
          e.calmness
        FROM story_memories m
        LEFT JOIN stories s
          ON s.id = m.story_id
          AND s.visibility = 'public'
          AND s.moderation_status = 'visible'
          AND s.published_at IS NOT NULL
        LEFT JOIN story_emotions e
          ON e.story_id = s.id
        WHERE m.user_id = ?
          AND (? IS NULL OR m.id < ?)
        ORDER BY m.id DESC
        LIMIT ${PAGE_SIZE + 1}
      `,
    [userId, beforeId, beforeId],
  );

  const page = rows.slice(0, PAGE_SIZE);

  return {
    items: page.map((row) => {
      const available =
        row.id !== null &&
        row.sadness !== null &&
        row.anxiety !== null &&
        row.hope !== null &&
        row.calmness !== null;

      return {
        id: row.memory_id,
        storyId: row.story_id,
        story: available
          ? {
              id: row.id!,
              title: row.title!,
              content: row.content!,
              emotions: [
                Number(row.sadness),
                Number(row.anxiety),
                Number(row.hope),
                Number(row.calmness),
              ] as EmotionVector,
            }
          : null,
      };
    }),
    nextCursor:
      rows.length > PAGE_SIZE ? page[page.length - 1].memory_id : null,
  };
}

export async function findReceivedSupports(
  userId: number,
  beforeId: number | null = null,
) {
  const [rows] = await pool.execute<ReceivedRow[]>(
    `
        SELECT
          r.id,
          r.story_id,
          s.title AS story_title,
          r.kind,
          r.created_at
        FROM story_supports r
        INNER JOIN stories s
          ON s.id = r.story_id
        WHERE s.user_id = ?
          AND (? IS NULL OR r.id < ?)
        ORDER BY r.id DESC
        LIMIT ${PAGE_SIZE + 1}
      `,
    [userId, beforeId, beforeId],
  );

  const page = rows.slice(0, PAGE_SIZE);

  return {
    items: page.map((row) => ({
      id: row.id,
      storyId: row.story_id,
      storyTitle: row.story_title,
      kind: row.kind,
      createdAt: row.created_at,
    })),
    nextCursor: rows.length > PAGE_SIZE ? page[page.length - 1].id : null,
  };
}
