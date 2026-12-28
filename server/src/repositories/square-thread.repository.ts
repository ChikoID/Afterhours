import type { RowDataPacket, ResultSetHeader } from "mysql2";

import { pool } from "../config/database.js";

import type {
  CreateSquareReplyInput,
  SquareReplyFilters,
  SquareReportReason,
} from "../services/square.service.js";

const REPLY_PAGE_SIZE = 20;

interface SquareReplyRow extends RowDataPacket {
  post_id: number;

  reply_id: number | null;

  content: string | null;

  created_at: Date | null;
}

export type SquareReportResult = "created" | "duplicate" | "unavailable";

function isDuplicateEntry(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "ER_DUP_ENTRY"
  );
}

/**
 * Membaca balasan anonim dengan cursor pagination.
 *
 * LEFT JOIN memungkinkan thread kosong dibedakan
 * dari posting yang sudah tidak tersedia.
 */
export async function findSquareReplies(
  postId: number,
  filters: SquareReplyFilters,
) {
  const [rows] = await pool.execute<SquareReplyRow[]>(
    `
      SELECT
        p.id AS post_id,
        r.id AS reply_id,
        r.content,
        r.created_at

      FROM square_posts p

      INNER JOIN square_topics t
        ON t.id = p.topic_id

      LEFT JOIN square_replies r
        ON r.post_id = p.id
        AND r.moderation_status = 'visible'
        AND (? IS NULL OR r.id < ?)

      WHERE p.id = ?
        AND p.moderation_status = 'visible'
        AND t.is_active = TRUE

      ORDER BY r.id DESC

      LIMIT ${REPLY_PAGE_SIZE + 1}
    `,
    [filters.beforeId, filters.beforeId, postId],
  );

  if (rows.length === 0) {
    return null;
  }

  const availableReplies = rows.flatMap((row) => {
    if (
      row.reply_id === null ||
      row.content === null ||
      row.created_at === null
    ) {
      return [];
    }

    return [
      {
        id: row.reply_id,

        content: row.content,

        createdAt: row.created_at.toISOString(),
      },
    ];
  });

  const hasMore = availableReplies.length > REPLY_PAGE_SIZE;

  const replies = availableReplies.slice(0, REPLY_PAGE_SIZE);

  return {
    postId,

    replies,

    nextCursor: hasMore ? (replies[replies.length - 1]?.id ?? null) : null,
  };
}

/**
 * Mengirim balasan anonim hanya pada posting aktif.
 */
export async function createSquareReply(
  userId: number,
  postId: number,
  input: CreateSquareReplyInput,
): Promise<number | null> {
  const [result] = await pool.execute<ResultSetHeader>(
    `
      INSERT INTO square_replies (
        post_id,
        user_id,
        content
      )
      SELECT
        p.id,
        ?,
        ?
      FROM square_posts p

      INNER JOIN square_topics t
        ON t.id = p.topic_id

      WHERE p.id = ?
        AND p.moderation_status = 'visible'
        AND t.is_active = TRUE
    `,
    [userId, input.content, postId],
  );

  return result.affectedRows === 1 ? result.insertId : null;
}

/**
 * Melaporkan posting anonim.
 */
export async function reportSquarePost(
  reporterId: number,
  postId: number,
  reason: SquareReportReason,
): Promise<SquareReportResult> {
  try {
    const [result] = await pool.execute<ResultSetHeader>(
      `
          INSERT INTO square_post_reports (
            post_id,
            reporter_id,
            reason
          )
          SELECT
            p.id,
            ?,
            ?
          FROM square_posts p

          INNER JOIN square_topics t
            ON t.id = p.topic_id

          WHERE p.id = ?
            AND p.user_id <> ?
            AND p.moderation_status = 'visible'
            AND t.is_active = TRUE
        `,
      [reporterId, reason, postId, reporterId],
    );

    return result.affectedRows === 1 ? "created" : "unavailable";
  } catch (error) {
    if (isDuplicateEntry(error)) {
      return "duplicate";
    }

    throw error;
  }
}

/**
 * Melaporkan sebuah balasan dalam thread.
 */
export async function reportSquareReply(
  reporterId: number,
  postId: number,
  replyId: number,
  reason: SquareReportReason,
): Promise<SquareReportResult> {
  try {
    const [result] = await pool.execute<ResultSetHeader>(
      `
          INSERT INTO square_reply_reports (
            reply_id,
            reporter_id,
            reason
          )
          SELECT
            r.id,
            ?,
            ?
          FROM square_replies r

          INNER JOIN square_posts p
            ON p.id = r.post_id

          INNER JOIN square_topics t
            ON t.id = p.topic_id

          WHERE p.id = ?
            AND r.id = ?
            AND r.user_id <> ?
            AND r.moderation_status = 'visible'
            AND p.moderation_status = 'visible'
            AND t.is_active = TRUE
        `,
      [reporterId, reason, postId, replyId, reporterId],
    );

    return result.affectedRows === 1 ? "created" : "unavailable";
  } catch (error) {
    if (isDuplicateEntry(error)) {
      return "duplicate";
    }

    throw error;
  }
}
