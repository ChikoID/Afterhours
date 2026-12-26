import type { ReportReason } from "../repositories/lantern.repository.js";

export function parseLanternId(value: unknown): number | null {
  if (typeof value !== "string" || !/^\d+$/.test(value)) {
    return null;
  }

  const id = Number(value);
  return Number.isSafeInteger(id) && id >= 1 && id <= 4294967295 ? id : null;
}

export function parseLanternPage(value: unknown): number | null {
  if (value === undefined) return 1;
  if (typeof value !== "string" || !/^\d+$/.test(value)) {
    return null;
  }

  const page = Number(value);

  return Number.isSafeInteger(page) && page >= 1 ? page : null;
}

export function parseReportReason(value: unknown): ReportReason | null {
  switch (value) {
    case "privacy":
    case "harassment":
    case "unsafe":
    case "other":
      return value;

    default:
      return null;
  }
}
