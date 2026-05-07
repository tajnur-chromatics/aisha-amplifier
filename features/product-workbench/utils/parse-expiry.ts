const DAY_MS = 24 * 60 * 60 * 1000;

export function parseExpiry(raw: string | null): { label: string; isSoon: boolean } | null {
  if (!raw) return null;
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return null;

  const now = Date.now();
  const diffMs = date.getTime() - now;
  const diffDays = Math.ceil(diffMs / DAY_MS);

  if (diffMs < 0) {
    return { label: "Expired", isSoon: true };
  }

  const formatted = date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  const isSoon = diffDays <= 7;
  const label =
    diffDays === 0
      ? "Expires today"
      : diffDays === 1
        ? "Expires tomorrow"
        : diffDays <= 7
          ? `Expires in ${diffDays} days`
          : `Expires ${formatted}`;

  return { label, isSoon };
}
