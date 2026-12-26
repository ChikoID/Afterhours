import type { PublicUser, UserWithPassword } from "../../src/types/auth.js";

import type { UpdateProfileInput } from "../../src/types/profile.js";

interface TestSession {
  userId: number;
  expiresAt: number;
}

export const authStore = {
  users: new Map<number, UserWithPassword>(),

  sessions: new Map<string, TestSession>(),

  reset() {
    this.users.clear();
    this.sessions.clear();
  },
};

function toPublicUser(user: UserWithPassword): PublicUser {
  return {
    id: user.id,
    username: user.username,
    avatar: user.avatar,
  };
}

function duplicateUsernameError() {
  return Object.assign(new Error("Duplicate username"), {
    code: "ER_DUP_ENTRY",
  });
}

export const userRepository = {
  async createUser(username: string, password: string): Promise<PublicUser> {
    const exists = [...authStore.users.values()].some(
      (user) => user.username === username,
    );

    if (exists) {
      throw duplicateUsernameError();
    }

    const id = Math.max(0, ...authStore.users.keys()) + 1;

    const user: UserWithPassword = {
      id,
      username,
      password,
      avatar: null,
    };

    authStore.users.set(id, user);

    return toPublicUser(user);
  },

  async findUserByUsername(username: string): Promise<UserWithPassword | null> {
    return (
      [...authStore.users.values()].find(
        (user) => user.username === username,
      ) ?? null
    );
  },

  async findUserById(userId: number): Promise<PublicUser | null> {
    const user = authStore.users.get(userId);

    return user ? toPublicUser(user) : null;
  },

  async updateUserProfile(
    userId: number,
    input: UpdateProfileInput,
  ): Promise<PublicUser | null> {
    const user = authStore.users.get(userId);

    if (!user) {
      return null;
    }

    const duplicate = [...authStore.users.values()].some(
      (item) => item.id !== userId && item.username === input.username,
    );

    if (duplicate) {
      throw duplicateUsernameError();
    }

    const updated = {
      ...user,
      username: input.username,
      avatar: input.avatar,
    };

    authStore.users.set(userId, updated);

    return toPublicUser(updated);
  },
};

export const sessionRepository = {
  async createSession(userId: number, tokenHash: string): Promise<void> {
    authStore.sessions.set(tokenHash, {
      userId,

      expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000,
    });
  },

  async findSessionUser(tokenHash: string): Promise<PublicUser | null> {
    const session = authStore.sessions.get(tokenHash);

    if (!session || session.expiresAt <= Date.now()) {
      return null;
    }

    return userRepository.findUserById(session.userId);
  },

  async deleteSession(tokenHash: string): Promise<void> {
    authStore.sessions.delete(tokenHash);
  },
};
