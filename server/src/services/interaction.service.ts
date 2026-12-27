import {
  SUPPORT_KINDS,
  type SupportKind,
} from "../repositories/interaction.repository.js";

export function parseSupportKind(value: unknown): SupportKind | null {
  if (
    typeof value !== "string" ||
    !SUPPORT_KINDS.includes(value as SupportKind)
  ) {
    return null;
  }

  return value as SupportKind;
}
