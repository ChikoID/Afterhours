export function parseStorySlug(value: unknown): string | null {
  if (typeof value !== "string" || value.length < 1 || value.length > 80) {
    return null;
  }

  const pattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

  return pattern.test(value) ? value : null;
}
