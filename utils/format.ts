/**
 * Safe number accessor with fallback
 */
export const safeNumber = (
  value: number | null | undefined,
  fallback: number = 0
): number => {
  return value ?? fallback;
};

/**
 * Format a number with locale-aware grouping and fixed decimal places
 */
export const formatNumber = (
  value: number,
  { minDecimals = 2, maxDecimals = 2 }: { minDecimals?: number; maxDecimals?: number } = {},
): string =>
  Intl.NumberFormat("en-US", {
    minimumFractionDigits: minDecimals,
    maximumFractionDigits: maxDecimals,
  }).format(value);

/**
 * Format large numbers with K/M suffix
 */
export const formatCompactNumber = (
  value: number | null | undefined
): string => {
  const num = safeNumber(value);

  if (num >= 1_000_000) {
    return `${(num / 1_000_000).toFixed(1)}M`;
  }
  if (num >= 1_000) {
    return `${(num / 1_000).toFixed(1)}K`;
  }
  return num.toString();
};
