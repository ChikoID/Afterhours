import type { RowDataPacket, ResultSetHeader } from "mysql2";

import { pool } from "../config/database.js";

import type {
  CreateSquarePostInput,
  SquarePostFilters,
} from "../services/square.service.js";

import {
  isPerspectiveVector,
  type PerspectiveVector,
} from "@afterhours/matrix";

import type {
  SquareContributionKind,
  SquareContributionFilters,
} from "../services/square.service.js";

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

const SQUARE_PAGE_SIZE = 12;

interface SquarePostRow extends RowDataPacket {
  id: number;

  topic_id: number;
  topic_slug: string;
  topic_name: string;

  title: string;
  content: string;

  created_at: Date;
  perspective_vector: unknown;
}

function parseStoredPerspective(value: unknown): PerspectiveVector | null {
  if (value === null) {
    return null;
  }

  let parsed: unknown = value;

  if (typeof value === "string") {
    parsed = JSON.parse(value);
  }

  if (!isPerspectiveVector(parsed)) {
    throw new Error("Invalid stored perspective vector");
  }

  return parsed;
}

function mapSquarePost(row: SquarePostRow) {
  return {
    id: row.id,

    topic: {
      id: row.topic_id,
      slug: row.topic_slug,
      name: row.topic_name,
    },

    title: row.title,
    content: row.content,

    perspective: parseStoredPerspective(row.perspective_vector),

    createdAt: row.created_at.toISOString(),
  };
}

export async function findSquarePosts(filters: SquarePostFilters) {
  const [rows] = await pool.execute<SquarePostRow[]>(
    `
      SELECT
        p.id,
        p.title,
        p.content,
        p.perspective_vector,
        p.created_at,

        t.id AS topic_id,
        t.slug AS topic_slug,
        t.name AS topic_name

      FROM square_posts p

      INNER JOIN square_topics t
        ON t.id = p.topic_id

      WHERE p.moderation_status = 'visible'
        AND t.is_active = TRUE

        AND (? IS NULL OR p.topic_id = ?)
        AND (? IS NULL OR p.id < ?)

      ORDER BY p.id DESC

      LIMIT ${SQUARE_PAGE_SIZE + 1}
    `,
    [filters.topicId, filters.topicId, filters.beforeId, filters.beforeId],
  );

  const hasMore = rows.length > SQUARE_PAGE_SIZE;

  const page = rows.slice(0, SQUARE_PAGE_SIZE);

  return {
    posts: page.map(mapSquarePost),

    nextCursor: hasMore ? (page[page.length - 1]?.id ?? null) : null,
  };
}

export async function createSquarePost(
  userId: number,
  input: CreateSquarePostInput,
): Promise<number | null> {
  const perspective =
    input.perspective === null ? null : JSON.stringify(input.perspective);

  const [result] = await pool.execute<ResultSetHeader>(
    `
      INSERT INTO square_posts (
        user_id,
        topic_id,
        title,
        content,
        perspective_vector,
        moderation_status
      )
      SELECT
        ?,
        t.id,
        ?,
        ?,
        ?,
        'visible'
      FROM square_topics t
      WHERE t.id = ?
        AND t.is_active = TRUE
    `,
    [userId, input.title, input.content, perspective, input.topicId],
  );

  if (result.affectedRows !== 1) {
    return null;
  }

  return result.insertId;
}

const PERSPECTIVE_CANDIDATE_LIMIT = 200;

type SquarePerspectiveCandidate = ReturnType<typeof mapSquarePost> & {
  perspective: PerspectiveVector;
};

/**
 * Mendapatkan kandidat perspective discovery.
 *
 * Hanya mengambil posting:
 * - Berstatus visible
 * - Berasal dari topik aktif
 * - Memiliki perspective vector
 * - Milik pengguna lain
 */
export async function findSquarePerspectiveCandidates(
  userId: number,
  topicId: number | null = null,
): Promise<SquarePerspectiveCandidate[]> {
  const [rows] = await pool.execute<SquarePostRow[]>(
    `
      SELECT
        p.id,
        p.title,
        p.content,
        p.perspective_vector,
        p.created_at,

        t.id AS topic_id,
        t.slug AS topic_slug,
        t.name AS topic_name

      FROM square_posts p

      INNER JOIN square_topics t
        ON t.id = p.topic_id

      WHERE p.moderation_status = 'visible'
        AND t.is_active = TRUE
        AND p.perspective_vector IS NOT NULL
        AND p.user_id <> ?

        AND (? IS NULL OR p.topic_id = ?)

      ORDER BY p.id DESC

      LIMIT ${PERSPECTIVE_CANDIDATE_LIMIT}
    `,
    [userId, topicId, topicId],
  );

  return rows.flatMap((row) => {
    const post = mapSquarePost(row);

    if (post.perspective === null) {
      return [];
    }

    return [
      {
        ...post,

        perspective: post.perspective,
      },
    ];
  });
}

const CONTRIBUTION_PAGE_SIZE = 12;

interface SquareContributionRow extends RowDataPacket {
  id: number;

  post_id: number;

  title: string | null;

  content: string;

  perspective_vector: unknown;

  moderation_status: "visible" | "hidden";

  public_visible: number | boolean;

  created_at: Date;
}

/**
 * Membaca kontribusi pribadi berdasarkan user ID
 * yang diperoleh dari autentikasi session.
 */
export async function findSquareContributions(
  userId: number,
  filters: SquareContributionFilters,
) {
  const query =
    filters.kind === "posts"
      ? `
        SELECT
          p.id,
          p.id AS post_id,
          p.title,
          p.content,
          p.perspective_vector,
          p.moderation_status,

          (
            p.moderation_status = 'visible'
            AND t.is_active = TRUE
          ) AS public_visible,

          p.created_at

        FROM square_posts p

        INNER JOIN square_topics t
          ON t.id = p.topic_id

        WHERE p.user_id = ?
          AND p.moderation_status <> 'deleted'
          AND (? IS NULL OR p.id < ?)

        ORDER BY p.id DESC

        LIMIT ${CONTRIBUTION_PAGE_SIZE + 1}
      `
      : `
        SELECT
          r.id,
          r.post_id,

          CASE
            WHEN p.moderation_status = 'visible'
              AND t.is_active = TRUE
            THEN p.title
            ELSE NULL
          END AS title,

          r.content,
          NULL AS perspective_vector,
          r.moderation_status,

          (
            r.moderation_status = 'visible'
            AND p.moderation_status = 'visible'
            AND t.is_active = TRUE
          ) AS public_visible,

          r.created_at

        FROM square_replies r

        INNER JOIN square_posts p
          ON p.id = r.post_id

        INNER JOIN square_topics t
          ON t.id = p.topic_id

        WHERE r.user_id = ?
          AND r.moderation_status <> 'deleted'
          AND (? IS NULL OR r.id < ?)

        ORDER BY r.id DESC

        LIMIT ${CONTRIBUTION_PAGE_SIZE + 1}
      `;

  const [rows] = await pool.execute<SquareContributionRow[]>(query, [
    userId,
    filters.beforeId,
    filters.beforeId,
  ]);

  const hasMore = rows.length > CONTRIBUTION_PAGE_SIZE;

  const page = rows.slice(0, CONTRIBUTION_PAGE_SIZE);

  return {
    kind: filters.kind,

    items: page.map((row) => ({
      id: row.id,

      postId: row.post_id,

      title: row.title,

      content: row.content,

      perspective: parseStoredPerspective(row.perspective_vector),

      moderationStatus: row.moderation_status,

      publiclyVisible: Boolean(row.public_visible),

      createdAt: row.created_at.toISOString(),
    })),

    nextCursor: hasMore ? (page[page.length - 1]?.id ?? null) : null,
  };
}

/**
 * Menarik kontribusi sendiri menggunakan soft delete.
 */
export async function withdrawSquareContribution(
  userId: number,
  kind: SquareContributionKind,
  id: number,
): Promise<boolean> {
  const query =
    kind === "posts"
      ? `
        UPDATE square_posts
        SET moderation_status = 'deleted'
        WHERE id = ?
          AND user_id = ?
          AND moderation_status <> 'deleted'
      `
      : `
        UPDATE square_replies
        SET moderation_status = 'deleted'
        WHERE id = ?
          AND user_id = ?
          AND moderation_status <> 'deleted'
      `;

  const [result] = await pool.execute<ResultSetHeader>(query, [id, userId]);

  return result.affectedRows === 1;
}
