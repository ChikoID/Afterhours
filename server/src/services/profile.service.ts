import {
  findUserById,
  updateUserProfile,
} from "../repositories/user.repository.js";

import type { PublicUser } from "../types/auth.js";
import type { UpdateProfileInput } from "../types/profile.js";

export async function getUserProfile(
  userId: number,
): Promise<PublicUser | null> {
  return findUserById(userId);
}

export async function updateProfile(
  userId: number,
  input: UpdateProfileInput,
): Promise<PublicUser | null> {
  return updateUserProfile(userId, input);
}
