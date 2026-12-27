import { parseStorySlug } from "./interactive-story.service.js";

const MAX_UINT = 4294967295;

export class StorySessionError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);

    this.name = "StorySessionError";
    this.status = status;
    this.code = code;
  }
}

function isUnsignedInteger(value: unknown, minimum = 0): value is number {
  return (
    typeof value === "number" &&
    Number.isSafeInteger(value) &&
    value >= minimum &&
    value <= MAX_UINT
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function parseSessionId(value: unknown): number | null {
  if (typeof value !== "string" || !/^\d+$/.test(value)) {
    return null;
  }

  const id = Number(value);

  return isUnsignedInteger(id, 1) ? id : null;
}

export function parseStartSession(value: unknown): { slug: string } | null {
  if (!isRecord(value)) return null;

  const slug = parseStorySlug(value.slug);

  return slug === null ? null : { slug };
}

export function parseSessionChoice(value: unknown): {
  choiceId: number;
  expectedRevision: number;
} | null {
  if (!isRecord(value)) return null;

  if (
    !isUnsignedInteger(value.choiceId, 1) ||
    !isUnsignedInteger(value.expectedRevision)
  ) {
    return null;
  }

  return {
    choiceId: value.choiceId,
    expectedRevision: value.expectedRevision,
  };
}

export function parseSessionRestart(
  value: unknown,
): { expectedRevision: number } | null {
  if (!isRecord(value) || !isUnsignedInteger(value.expectedRevision)) {
    return null;
  }

  return {
    expectedRevision: value.expectedRevision,
  };
}

export function assertSessionRevision(actual: number, expected: number) {
  if (actual !== expected) {
    throw new StorySessionError(
      409,
      "SESSION_CHANGED",
      "Story progress has changed. Reload the session.",
    );
  }
}
