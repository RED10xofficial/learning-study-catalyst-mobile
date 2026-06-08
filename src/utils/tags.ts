/** Parse unit tags stored as JSON array (or comma-separated fallback). */
export function parseTags(tags: string | string[] | null | undefined): string[] {
  if (!tags) return [];
  if (Array.isArray(tags)) {
    return tags.map((t) => String(t).trim()).filter(Boolean);
  }
  const raw = tags.trim();
  if (!raw) return [];

  if (raw.startsWith('[')) {
    try {
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.map((t) => String(t).trim()).filter(Boolean);
      }
    } catch {
      // fall through to comma split
    }
  }

  return raw
    .split(',')
    .map((t) => t.trim().replace(/^["'\[]+|["'\]]+$/g, ''))
    .filter(Boolean);
}

/** Single-line tag label for cards; truncates with ellipsis in the UI. */
export function formatTagsLine(
  tags: string | string[] | null | undefined,
  separator = ' · ',
): string {
  return parseTags(tags).join(separator);
}
