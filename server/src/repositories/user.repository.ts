import type { ResultSetHeader, RowDataPacket } from "mysql2";

import { pool } from "../config/database.js";

import type { PublicUser, UserWithPassword } from "../types/auth.js";

interface UserRow extends RowDataPacket {
  id: number;
  username: string;
  avatar: string | null;
  password: string;
}

export async function createUser(
  username: string,
  password: string,
): Promise<PublicUser> {
  const [result] = await pool.execute<ResultSetHeader>(
    `
      INSERT INTO users (username, password)
      VALUES (?, ?)
      `,
    [username, password],
  );

  return {
    id: result.insertId,
    username,
    avatar: null,
  };
}

export async function findUserByUsername(
  username: string,
): Promise<UserWithPassword | null> {
  const [rows] = await pool.execute<UserRow[]>(
    `
    SELECT id, username, avatar, password
    FROM users
    WHERE username = ?
    LIMIT 1
    `,
    [username],
  );

  const user = rows[0];

  if (!user) {
    return null;
  }

  return {
    id: user.id,
    username: user.username,
    avatar: user.avatar,
    password: user.password,
  };
}
