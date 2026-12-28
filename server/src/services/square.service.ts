import {
  isPerspectiveVector,
  type PerspectiveVector,
} from "@afterhours/matrix";

const MAX_UNSIGNED_INT = 4_294_967_295;

export interface CreateSquarePostInput {
  topicId: number;
  title: string;
  content: string;
  perspective: PerspectiveVector | null;
}

export interface SquarePostFilters {
  topicId: number | null;
  beforeId: number | null;
}

function isValidId(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isSafeInteger(value) &&
    value > 0 &&
    value <= MAX_UNSIGNED_INT
  );
}

function parseQueryId(value: unknown): number | null {
  if (typeof value !== "string" || !/^[1-9]\d*$/.test(value)) {
    return null;
  }

  const parsed = Number(value);

  return isValidId(parsed) ? parsed : null;
}

export function parseSquarePostInput(
  input: unknown,
): CreateSquarePostInput | null {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return null;
  }

  const body = input as Record<string, unknown>;

  if (
    !isValidId(body.topicId) ||
    typeof body.title !== "string" ||
    typeof body.content !== "string"
  ) {
    return null;
  }

  const title = body.title.trim();
  const content = body.content.trim();

  if (
    title.length < 3 ||
    title.length > 120 ||
    content.length < 10 ||
    content.length > 2000
  ) {
    return null;
  }

  let perspective: PerspectiveVector | null = null;

  if (body.perspective !== undefined && body.perspective !== null) {
    if (!isPerspectiveVector(body.perspective)) {
      return null;
    }

    perspective = body.perspective;
  }

  return {
    topicId: body.topicId,
    title,
    content,
    perspective,
  };
}

export function parseSquarePostFilters(
  query: Record<string, unknown>,
): SquarePostFilters | null {
  const topicId =
    query.topicId === undefined ? null : parseQueryId(query.topicId);

  const beforeId =
    query.beforeId === undefined ? null : parseQueryId(query.beforeId);

  if (
    (query.topicId !== undefined && topicId === null) ||
    (query.beforeId !== undefined && beforeId === null)
  ) {
    return null;
  }

  return {
    topicId,
    beforeId,
  };
}

export const SQUARE_REPORT_REASONS = [
  "privacy",
  "harassment",
  "unsafe",
  "other",
] as const;

export type SquareReportReason = (typeof SQUARE_REPORT_REASONS)[number];

export interface CreateSquareReplyInput {
  content: string;
}

export interface SquareReplyFilters {
  beforeId: number | null;
}

export interface CreateSquareReportInput {
  reason: SquareReportReason;
}

/**
 * Memvalidasi ID yang berasal dari route parameter.
 */
export function parseSquareResourceId(value: unknown): number | null {
  return parseQueryId(value);
}

/**
 * Memvalidasi anonymous reply.
 */
export function parseSquareReplyInput(
  input: unknown,
): CreateSquareReplyInput | null {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return null;
  }

  const body = input as Record<string, unknown>;

  if (typeof body.content !== "string") {
    return null;
  }

  const content = body.content.trim();

  if (content.length < 3 || content.length > 1000) {
    return null;
  }

  return {
    content,
  };
}

/**
 * Memvalidasi cursor pagination.
 */
export function parseSquareReplyFilters(
  query: Record<string, unknown>,
): SquareReplyFilters | null {
  const beforeId =
    query.beforeId === undefined ? null : parseQueryId(query.beforeId);

  if (query.beforeId !== undefined && beforeId === null) {
    return null;
  }

  return {
    beforeId,
  };
}

/**
 * Memvalidasi alasan pelaporan.
 */
export function parseSquareReportInput(
  input: unknown,
): CreateSquareReportInput | null {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return null;
  }

  const body = input as Record<string, unknown>;

  const reason = SQUARE_REPORT_REASONS.find((item) => item === body.reason);

  if (!reason) {
    return null;
  }

  return {
    reason,
  };
}

export type SquareContributionKind = "posts" | "replies";

export interface SquareContributionFilters {
  kind: SquareContributionKind;

  beforeId: number | null;
}

export function parseSquareContributionKind(
  value: unknown,
): SquareContributionKind | null {
  if (value !== "posts" && value !== "replies") {
    return null;
  }

  return value;
}

export function parseSquareContributionFilters(
  query: Record<string, unknown>,
): SquareContributionFilters | null {
  const kind =
    query.kind === undefined
      ? "posts"
      : parseSquareContributionKind(query.kind);

  const beforeId =
    query.beforeId === undefined ? null : parseQueryId(query.beforeId);

  if (kind === null || (query.beforeId !== undefined && beforeId === null)) {
    return null;
  }

  return {
    kind,
    beforeId,
  };
}
