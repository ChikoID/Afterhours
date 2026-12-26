import type { AvatarId } from "@/constants/avatars";

export interface UpdateProfileInput {
  username: string;
  avatar: AvatarId | null;
}
