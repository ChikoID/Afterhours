import type { Pool, PoolConnection } from "mysql2/promise";

import type { ResultSetHeader, RowDataPacket } from "mysql2";

import { pool } from "../config/database.js";

import type {
  Story,
  StoryInput,
  StoryList,
  StoryVisibility,
} from "../types/story.js";

interface StoryRow extends RowDataPacket {
  id: number;
  title: string;
  content: string;
  visibility: StoryVisibility;

  sadness: number | string;
  anxiety: number | string;
  hope: number | string;
  calmness: number | string;

  created_at: Date | string;
  updated_at: Date | string;
}

type DatabaseExecutor = Pick<Pool, "execute">;

const PAGE_SIZE = 20;

const STORY_SELECT = `
  SELECT
    s.id,
    s.title,
    s.content,
    s.visibility,
    s.created_at,
    s.updated_at,

    COALESCE(e.sadness, 0) AS sadness,
    COALESCE(e.anxiety, 0) AS anxiety,
    COALESCE(e.hope, 0) AS hope,
    COALESCE(e.calmness, 0) AS calmness

  FROM stories AS s

  LEFT JOIN story_emotions AS e
    ON e.story_id = s.id
`;

function formatDate(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : value;
}

function mapStory(row: StoryRow): Story {
  return {
    id: row.id,
    title: row.title,
    content: row.content,

    visibility: row.visibility,

    emotions: [
      Number(row.sadness),
      Number(row.anxiety),
      Number(row.hope),
      Number(row.calmness),
    ],

    createdAt: formatDate(row.created_at),
    updatedAt: formatDate(row.updated_at),
  };
}

async function withTransaction<T>(
  operation: (connection: PoolConnection) => Promise<T>,
): Promise<T> {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const result = await operation(connection);

    await connection.commit();

    return result;
  } catch (error) {
    await connection.rollback();

    throw error;
  } finally {
    connection.release();
  }
}

export async function findPrivateStory(
  userId: number,
  storyId: number,
  db: DatabaseExecutor = pool,
): Promise<Story | null> {
  const [rows] = await db.execute<StoryRow[]>(
    `
      ${STORY_SELECT}

      WHERE s.id = ?
        AND s.user_id = ?
        AND s.visibility = 'private'

      LIMIT 1
      `,
    [storyId, userId],
  );

  const story = rows[0];

  return story ? mapStory(story) : null;
}

export async function findPrivateStories(
  userId: number,
  beforeId: number | null,
): Promise<StoryList> {
  const [rows] = await pool.execute<StoryRow[]>(
    `
      ${STORY_SELECT}

      WHERE s.user_id = ?
        AND s.visibility = 'private'
        AND (? IS NULL OR s.id < ?)

      ORDER BY s.id DESC

      LIMIT 21
      `,
    [userId, beforeId, beforeId],
  );

  const hasMore = rows.length > PAGE_SIZE;

  const stories = rows.slice(0, PAGE_SIZE).map(mapStory);

  return {
    stories,

    nextCursor: hasMore ? (stories[stories.length - 1]?.id ?? null) : null,
  };
}

export async function createStory(
  userId: number,
  input: StoryInput,
): Promise<Story> {
  return withTransaction(async (connection) => {
    const [result] = await connection.execute<ResultSetHeader>(
      `
          INSERT INTO stories (
            user_id,
            title,
            content,
            visibility
          )
          VALUES (?, ?, ?, 'private')
          `,
      [userId, input.title, input.content],
    );

    const storyId = result.insertId;

    await connection.execute(
      `
        INSERT INTO story_emotions (
          story_id,
          sadness,
          anxiety,
          hope,
          calmness
        )
        VALUES (?, ?, ?, ?, ?)
        `,
      [storyId, ...input.emotions],
    );

    const story = await findPrivateStory(userId, storyId, connection);

    if (!story) {
      throw new Error("Unable to retrieve created story.");
    }

    return story;
  });
}

export async function updateStory(
  userId: number,
  storyId: number,
  input: StoryInput,
): Promise<Story | null> {
  return withTransaction(async (connection) => {
    const [rows] = await connection.execute<RowDataPacket[]>(
      `
          SELECT id
          FROM stories

          WHERE id = ?
            AND user_id = ?
            AND visibility = 'private'

          FOR UPDATE
          `,
      [storyId, userId],
    );

    if (rows.length === 0) {
      return null;
    }

    await connection.execute(
      `
        UPDATE stories

        SET title = ?,
            content = ?,
            updated_at = CURRENT_TIMESTAMP

        WHERE id = ?
          AND user_id = ?
          AND visibility = 'private'
        `,
      [input.title, input.content, storyId, userId],
    );

    await connection.execute(
      `
        INSERT INTO story_emotions (
          story_id,
          sadness,
          anxiety,
          hope,
          calmness
        )

        VALUES (?, ?, ?, ?, ?)

        ON DUPLICATE KEY UPDATE
          sadness = ?,
          anxiety = ?,
          hope = ?,
          calmness = ?
        `,
      [storyId, ...input.emotions, ...input.emotions],
    );

    return findPrivateStory(userId, storyId, connection);
  });
}

export async function deleteStory(
  userId: number,
  storyId: number,
): Promise<boolean> {
  const [result] = await pool.execute<ResultSetHeader>(
    `
      DELETE FROM stories

      WHERE id = ?
        AND user_id = ?
        AND visibility = 'private'
      `,
    [storyId, userId],
  );

  return result.affectedRows > 0;
}
