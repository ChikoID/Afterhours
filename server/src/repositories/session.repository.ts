import type { RowDataPacket } from "mysql2";

import { pool } from "../config/database.js";

import type { PublicUser } from "../types/auth.js";

interface SessionUserRow extends RowDataPacket {
  id: number;
  username: string;
  avatar: string | null;
}

export async function createSession(
  userId: number,
  tokenHash: string,
): Promise<void> {
  await pool.execute(
    `
    INSERT INTO sessions (
      user_id,
      token_hash,
      expires_at
    )
    VALUES (
      ?,
      ?,
      DATE_ADD(UTC_TIMESTAMP(), INTERVAL 7 DAY)
    )
    `,
    [userId, tokenHash],
  );
}

export async function findSessionUser(
  tokenHash: string,
): Promise<PublicUser | null> {
  const [rows] = await pool.execute<SessionUserRow[]>(
    `
      SELECT
        users.id,
        users.username,
        users.avatar
      FROM sessions

      INNER JOIN users
        ON users.id = sessions.user_id

      WHERE sessions.token_hash = ?
        AND sessions.expires_at > UTC_TIMESTAMP()

      LIMIT 1
      `,
    [tokenHash],
  );

  const user = rows[0];

  if (!user) {
    return null;
  }

  return {
    id: user.id,
    username: user.username,
    avatar: user.avatar,
  };
}

export async function deleteSession(tokenHash: string): Promise<void> {
  await pool.execute(
    `
    DELETE FROM sessions
    WHERE token_hash = ?
    `,
    [tokenHash],
  );
}
