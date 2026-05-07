export const GENERATION_ESTIMATED_TIMES = {
  post: { avgSeconds: 60, label: "~1 minute" },
  image: { avgSeconds: 150, label: "~2-3 minutes" },
  reel: { avgSeconds: 480, label: "~8 minutes" },
} as const;

type ContentType = keyof typeof GENERATION_ESTIMATED_TIMES;

export function getEstimatedTime(contentType?: string | null) {
  if (!contentType) return GENERATION_ESTIMATED_TIMES.post;

  const normalized = contentType.toLowerCase();
  if (normalized === "video") {
    return GENERATION_ESTIMATED_TIMES.reel;
  }

  if (normalized in GENERATION_ESTIMATED_TIMES) {
    return GENERATION_ESTIMATED_TIMES[normalized as ContentType];
  }

  return GENERATION_ESTIMATED_TIMES.post;
}
