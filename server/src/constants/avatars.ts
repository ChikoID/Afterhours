export const AVATAR_IDS = [
  "moon",
  "cat",
  "fox",
  "star",
  "cloud",
  "frog",
] as const;

export type AvatarId = (typeof AVATAR_IDS)[number];

export function isAvatarId(value: unknown): value is AvatarId {
  return AVATAR_IDS.some((avatarId) => avatarId === value);
}
