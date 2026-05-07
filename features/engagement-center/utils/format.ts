import { parseBackendTimestamp } from "@/utils/date";
import { APIPlatform, APISentimentResponse } from "../types/aisha-comment-types";

/**
 * Format UTC date string to relative time (e.g., "2 hours ago")
 * Uses parseBackendTimestamp to ensure proper UTC to local timezone conversion
 */
export function formatRelativeTime(utcDate: string): string {
  const date = parseBackendTimestamp(utcDate);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSeconds = Math.floor(diffMs / 1000);
  const diffMinutes = Math.floor(diffSeconds / 60);
  const diffHours = Math.floor(diffMinutes / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffSeconds < 60) {
    return "just now";
  } else if (diffMinutes < 60) {
    return `${diffMinutes} minute${diffMinutes !== 1 ? "s" : ""} ago`;
  } else if (diffHours < 24) {
    return `${diffHours} hour${diffHours !== 1 ? "s" : ""} ago`;
  } else if (diffDays < 7) {
    return `${diffDays} day${diffDays !== 1 ? "s" : ""} ago`;
  } else {
    return date.toLocaleDateString("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }
}

/**
 * Get first image URL from mediaUrlsJson string
 */
export function getPostThumbnail(mediaUrlsJson?: string | null): string | null {
  if (!mediaUrlsJson) return null;

  try {
    const urls = JSON.parse(mediaUrlsJson);
    if (Array.isArray(urls) && urls.length > 0) {
      return urls[0];
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Format platform for display (lowercase)
 */
export function formatPlatformForIcon(platform: APIPlatform): "instagram" | "facebook" | "tiktok" | "x" | "youtube" {
  return platform.toLowerCase() as "instagram" | "facebook" | "tiktok" | "x" | "youtube";
}

/**
 * Format sentiment for display (lowercase, with default)
 */
export function formatSentimentForBadge(sentiment: APISentimentResponse): string {
  if (!sentiment) return "neutral";
  return sentiment.toLowerCase();
}

/**
 * Format date for post display (e.g., "22 Nov 2025, Sat 12:00 AM")
 * Uses parseBackendTimestamp to ensure proper UTC to local timezone conversion
 */
export function formatPostDate(utcDate?: string | null): string {
  if (!utcDate) return "";

  const date = parseBackendTimestamp(utcDate);
  return date.toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
    weekday: "short",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

/**
 * Get a display name for comment authors, falling back to
 * "{Platform} User" when the username is missing.
 */
export function getCommentDisplayName(username: string, platform: APIPlatform): string {
  if (username?.trim()) return username;
  const capitalizedPlatform = platform.charAt(0).toUpperCase() + platform.slice(1);
  return `${capitalizedPlatform} User`;
}

/**
 * Get user initials from username
 */
export function getUserInitials(username: string): string {
  if (!username) return "";
  return username
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

/**
 * Placeholder image for posts without thumbnails
 */
import placeholderThumbnail from "@/assets/placeholders/placeholder-thumbnail.jpg";

export const PLACEHOLDER_THUMBNAIL = placeholderThumbnail.src;

/**
 * Format date for scheduled reply (e.g., "11/22/2025, 12:00:00 PM")
 * Uses parseBackendTimestamp to ensure proper UTC to local timezone conversion
 */
export function formatScheduledDate(utcDate: string): string {
  const date = parseBackendTimestamp(utcDate);
  return date.toLocaleString();
}
