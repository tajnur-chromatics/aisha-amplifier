import { format } from "date-fns";
import { ensureUtcTimestamp } from "@/utils/date";
import { PostStatus } from "../types";

interface TimeDisplayOptions {
  status: PostStatus;
  scheduledAt?: string;
  publishedAt?: string;
  createdAt?: string;
}

/**
 * Get the user's timezone string in format (UTC+6) or (UTC-5)
 */
function getTimezoneString(): string {
  const tzOffset = new Date().getTimezoneOffset();
  const tzHours = Math.abs(Math.floor(tzOffset / 60));
  const tzSign = tzOffset <= 0 ? "+" : "-";
  return `(UTC${tzSign}${tzHours})`;
}

/**
 * Format a date with the standard format: "MMM dd, yyyy at h:mm a (UTC+X)"
 */
function formatDateTime(date: Date): string {
  const tzString = getTimezoneString();
  return `${format(date, "MMM dd, yyyy")} at ${format(
    date,
    "h:mm a"
  )} ${tzString}`;
}

export function getTimeDisplay({
  status,
  scheduledAt,
  publishedAt,
  createdAt,
}: TimeDisplayOptions): string {
  try {
    // For published posts: "Published on Dec 01, 2025 at 4:00 PM (UTC+6)"
    if (status === "published" && publishedAt) {
      const publishedDate = new Date(ensureUtcTimestamp(publishedAt));
      return `${formatDateTime(publishedDate)}`;
    }

    // For scheduled posts: "Scheduled for Dec 01, 2025 at 4:00 PM (UTC+6)"
    if (status === "scheduled" && scheduledAt) {
      const scheduleDate = new Date(ensureUtcTimestamp(scheduledAt));
      return `Scheduled for ${formatDateTime(scheduleDate)}`;
    }

    // For draft posts: "Created on Dec 01, 2025 at 4:00 PM (UTC+6)"
    if (status === "draft" && createdAt) {
      const createdDate = new Date(ensureUtcTimestamp(createdAt));
      return `Created on ${formatDateTime(createdDate)}`;
    }

    // Fallback for other statuses with scheduledAt
    if (scheduledAt) {
      const scheduleDate = new Date(ensureUtcTimestamp(scheduledAt));
      return formatDateTime(scheduleDate);
    }

    // Fallback for createdAt
    if (createdAt) {
      const createdDate = new Date(ensureUtcTimestamp(createdAt));
      return `Created on ${formatDateTime(createdDate)}`;
    }

    return "Unknown time";
  } catch {
    return "Unknown time";
  }
}
