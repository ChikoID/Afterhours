import { ApiRequestError } from "@/services/api";
import type { Key } from "@/i18n/dictionary";

const codes: Partial<Record<string, Key>> = {
  INVALID_ORIGIN: "The server does not allow requests from this address.",
  ROOM_DECORATION_UNAVAILABLE: "Decoration unavailable.",
  ROOM_DECORATION_ALREADY_OWNED: "You already own this decoration.",
  ROOM_DECORATION_NOT_OWNED: "Unlock this decoration first.",
  ROOM_PLACEMENT_NOT_FOUND: "Decoration unavailable.",
  STORY_NOT_FOUND: "This story is unavailable.",
  STORY_NOT_AVAILABLE: "This story is unavailable.",
  JOURNEY_NOT_FOUND: "Your journey could not be found.",
  CHOICE_NOT_AVAILABLE: "Reload the story to continue.",
  CHOICE_NOT_FOUND: "Reload the story to continue.",
  SESSION_CHANGED: "Reload the story to continue.",
  STORY_COMPLETED: "Journey Completed",
  SQUARE_TOPIC_NOT_FOUND: "This topic is unavailable.",
  SQUARE_CONTRIBUTION_NOT_FOUND: "This contribution is unavailable.",
  SQUARE_REPORT_UNAVAILABLE: "This report is no longer available.",
  PUBLISHING_DISABLED: "Publishing is unavailable.",
  PAYLOAD_TOO_LARGE: "Please shorten your submission.",
  INVALID_CREDENTIALS: "Incorrect username or password.",
  USERNAME_TAKEN: "Username already taken.",
  NETWORK_ERROR: "Tidak dapat terhubung ke server",
  INVALID_RESPONSE: "Response server tidak valid",
  REQUEST_FAILED: "Request gagal",
  SQUARE_ALREADY_REPORTED: "Already reported.",
  ROOM_REVISION_CONFLICT: "Your room changed elsewhere. Sync before saving.",
  ROOM_INSUFFICIENT_RESOURCES: "Not enough resources.",
  ROOM_POSITION_OCCUPIED: "Tile already occupied.",
  LANTERN_NOT_AVAILABLE: "Unavailable lantern",
  SQUARE_THREAD_NOT_FOUND: "Discussion unavailable",
  ZERO_EMOTION_VECTOR: "Tentukan minimal satu intensitas emosi terlebih dahulu.",
};

export function feedbackKey(error: unknown): Key {
  if (error instanceof ApiRequestError) {
    if (error.status >= 500) return "Something went wrong. Please try again.";
    if (Object.hasOwn(codes, error.code)) return codes[error.code]!;
    if (error.status === 401) return "Session expired. Please sign in again.";
    if (error.status === 429) return "Too many requests. Try again later.";
    if (error.code.startsWith("INVALID_")) return "Please check your input.";
  }
  return "Something went wrong. Please try again.";
}
