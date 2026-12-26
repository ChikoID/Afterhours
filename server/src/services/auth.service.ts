import type { Credentials, PublicUser } from "../types/auth.js";

import {
  createUser,
  findUserByUsername,
} from "../repositories/user.repository.js";

import {
  createSession,
  deleteSession,
} from "../repositories/session.repository.js";

import { hashPassword, verifyPassword } from "../utils/password.js";
import { createSessionToken, hashSessionToken } from "../utils/session.js";
const DUMMY_PASSWORD = `scrypt-v1$${"00".repeat(16)}$${"00".repeat(64)}`;

export async function registerAccount(
  credentials: Credentials,
): Promise<PublicUser> {
  const password = await hashPassword(credentials.password);
  return createUser(credentials.username, password);
}

export async function authenticate(
  credentials: Credentials,
): Promise<PublicUser | null> {
  const user = await findUserByUsername(credentials.username);

  const validPassword = await verifyPassword(
    credentials.password,
    user?.password ?? DUMMY_PASSWORD,
  );

  if (!user || !validPassword) {
    return null;
  }

  return {
    id: user.id,
    username: user.username,
    avatar: user.avatar,
  };
}

export async function issueSession(
  userId: number,
  previousToken: string | null,
): Promise<string> {
  if (previousToken) {
    await deleteSession(hashSessionToken(previousToken));
  }

  const token = createSessionToken();

  await createSession(userId, hashSessionToken(token));

  return token;
}

export async function revokeSession(token: string): Promise<void> {
  await deleteSession(hashSessionToken(token));
}
