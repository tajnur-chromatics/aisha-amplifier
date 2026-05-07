// Simple hash function for deduplication
export const hashString = (str: string): string => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  return hash.toString(36);
};

// Extract userPageTokenId from partialParametersJson
export const extractUserPageTokenId = (
  partialParametersJson: string | null | undefined,
): number | null => {
  if (!partialParametersJson) return null;
  try {
    const parsed = JSON.parse(partialParametersJson);
    return typeof parsed.userPageTokenId === "number"
      ? parsed.userPageTokenId
      : null;
  } catch {
    return null;
  }
};