const DEFAULT_ROUTE = "/world";

export function getAuthRedirect(state: unknown): string {
  if (typeof state !== "object" || state === null || !("from" in state)) {
    return DEFAULT_ROUTE;
  }

  const from = state.from;

  if (
    typeof from !== "string" ||
    !from.startsWith("/") ||
    from.startsWith("//") ||
    from.includes("\\")
  ) {
    return DEFAULT_ROUTE;
  }

  const pathname = from.split(/[?#]/)[0];

  if (!pathname || /^\/(?:login|register)(?:\/|$)/i.test(pathname)) {
    return DEFAULT_ROUTE;
  }

  return from;
}
