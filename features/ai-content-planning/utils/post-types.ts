export interface PostTypeEntry {
  type: string;
  count: number;
}

export const DEFAULT_POST_TYPES: PostTypeEntry[] = [
  { type: "Text", count: 0 },
  { type: "Image", count: 0 },
  { type: "Video", count: 0 },
];

/**
 * Builds a JSON string from post type entries.
 * @param entries - Array of post type entries with type and count
 * @returns JSON string representation (e.g., '{"Text":1,"Image":2,"Video":0}')
 */
export function buildPostTypeJson(entries: PostTypeEntry[]): string {
  const obj: Record<string, number> = {};
  for (const entry of entries) {
    if (entry.type) obj[entry.type] = entry.count;
  }
  return JSON.stringify(obj);
}

/**
 * Parses a JSON string back into post type entries.
 * Handles malformed JSON and invalid shapes gracefully by falling back to defaults.
 * @param json - JSON string to parse
 * @returns Array of post type entries with validated counts
 */
export function parsePostTypeJson(json: string): PostTypeEntry[] {
  try {
    const parsed = JSON.parse(json) as Record<string, unknown>;
    return DEFAULT_POST_TYPES.map(({ type }) => ({
      type,
      count: typeof parsed[type] === "number" ? parsed[type] : 0,
    }));
  } catch {
    return DEFAULT_POST_TYPES.map((pt) => ({ ...pt }));
  }
}
