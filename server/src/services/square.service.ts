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
