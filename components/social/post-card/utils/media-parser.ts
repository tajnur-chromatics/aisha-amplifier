import { PostMediaData, MediaType } from "../types";

/**
 * Parse media URLs from various formats
 */
export function parseMediaUrls(mediaUrlsJson: string | null | undefined): string[] {
  if (!mediaUrlsJson || mediaUrlsJson === "string") {
    return [];
  }

  try {
    const parsed = JSON.parse(mediaUrlsJson);
    if (Array.isArray(parsed)) {
      return parsed.filter((url): url is string => typeof url === "string");
    }
    if (typeof parsed === "string") {
      return [parsed];
    }
  } catch {
    // If parsing fails, treat as direct URL
    if (typeof mediaUrlsJson === "string") {
      return [mediaUrlsJson];
    }
  }

  return [];
}

/**
 * Get the primary media URL from a JSON string
 */
export function getPrimaryMediaUrl(mediaUrlsJson: string | null | undefined): string | null {
  const urls = parseMediaUrls(mediaUrlsJson);
  return urls[0] ?? null;
}

/**
 * Convert raw data to PostMediaData format
 */
export function toPostCardMedia(
  mediaUrlsJson: string | null | undefined,
  type: MediaType = "image"
): PostMediaData | undefined {
  const urls = parseMediaUrls(mediaUrlsJson);

  if (urls.length === 0) {
    return undefined;
  }

  return {
    type: urls.length > 1 ? "carousel" : type,
    url: urls[0],
    urls: urls.length > 1 ? urls : undefined,
  };
}

/**
 * Determine media type from URL or metadata
 */
export function inferMediaType(url: string, mediaType?: string): MediaType {
  if (mediaType) {
    const lowerType = mediaType.toLowerCase();
    if (lowerType.includes("video") || lowerType.includes("reel")) {
      return "video";
    }
    if (lowerType.includes("carousel") || lowerType.includes("album")) {
      return "carousel";
    }
  }

  // Infer from URL extension
  const extension = url.split(".").pop()?.toLowerCase();
  if (extension && ["mp4", "mov", "webm", "avi"].includes(extension)) {
    return "video";
  }

  return "image";
}
