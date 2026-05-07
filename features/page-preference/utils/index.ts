export const POST_TYPE_OPTIONS = [
  { value: "text", label: "Text" },
  { value: "image", label: "Image" },
  { value: "reel", label: "Reel" },
];

// Add an entry here whenever a new platform is onboarded.
// Map post type values to the reason they are disabled on that platform.
const PLATFORM_DISABLED_POST_TYPES: Record<string, Record<string, string>> = {
  facebook: {},
  instagram: { text: "Text posts are not supported on Instagram" },
  tiktok: { text: "Text posts are not supported on TikTok", image: "Image posts are not supported on TikTok" },
};

export function getPostTypeOptions(platform?: string | null, loginMethod?: string | null) {
  // Platform restrictions are authoritative when platform is known.
  // loginMethod === "meta" only collapses to "facebook" when no platform is set
  // (legacy preferences that predate the platform field).
  const platformLower = platform?.toLowerCase();
  const effectivePlatform = platformLower
    ? platformLower
    : loginMethod?.toLowerCase() === "meta"
      ? "facebook"
      : undefined;

  const disabledReasons = effectivePlatform
    ? (PLATFORM_DISABLED_POST_TYPES[effectivePlatform.toLowerCase()] ?? {})
    : {};

  return POST_TYPE_OPTIONS.map((opt) => ({
    ...opt,
    disabled: opt.value in disabledReasons,
    disabledReason: disabledReasons[opt.value],
  }));
}

const VALID_POST_TYPE_VALUES = new Set<string>(POST_TYPE_OPTIONS.map((o) => o.value));

/**
 * Parses the raw postTypes string from the backend (e.g. "text | image | video,image,reel,text")
 * and returns only the valid, deduplicated post type values.
 */
export function parsePostTypes(raw: string): string[] {
  return [
    ...new Set(
      raw
        .split(/[,|]/)
        .map((s) => s.trim().toLowerCase())
        .filter((s): s is string => VALID_POST_TYPE_VALUES.has(s)),
    ),
  ];
}
