import type { AvatarId } from "../constants/avatars.js";

export interface UpdateProfileInput {
  username: string;
  avatar: AvatarId | null;
}
