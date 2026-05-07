import {
  isToday,
  isTomorrow,
  isYesterday,
  isSameDay,
  isFuture,
  format,
} from "date-fns";
import { parseBackendTimestamp } from "@/utils/date";
import { ActivityType } from "@/features/dashboard/types";

/** Verb used before the time string, varies by activity type and tense */
const ACTIVITY_VERBS: Record<ActivityType, { future: string; past: string }> = {
  [ActivityType.PostCreated]: { future: "Posting", past: "Created" },
  [ActivityType.PostScheduled]: { future: "Posting", past: "Posted" },
  [ActivityType.PostGuardrailBlocked]: { future: "Blocked", past: "Blocked" },
  [ActivityType.PostApprovalPending]: {
    future: "Needs approval by",
    past: "Pending since",
  },
  [ActivityType.PostPublished]: { future: "Publishing", past: "Published" },
  [ActivityType.PostPublishFailed]: { future: "Failing", past: "Failed" },
  [ActivityType.CommentBurst]: { future: "Expected", past: "Detected" },
  [ActivityType.CommentMarkedCritical]: { future: "Flagged", past: "Flagged" },
  [ActivityType.ReplyScheduled]: { future: "Replying", past: "Replied" },
  [ActivityType.AutoReplyBurst]: { future: "Expected", past: "Detected" },
  [ActivityType.EngagementDropDetected]: {
    future: "Expected",
    past: "Detected",
  },
  [ActivityType.ConnectionIssue]: {
    future: "Issue since",
    past: "Issue since",
  },
  [ActivityType.ReplyPublished]: { future: "Replying", past: "Replied" },
  [ActivityType.PeakWindowDetected]: { future: "Peak at", past: "Peak at" },
  [ActivityType.BrandCreated]: { future: "Creating", past: "Created" },
};

/**
 * Generates a contextual, human-readable description from activity type and dates.
 * Combines the activity verb with relative time for actionable descriptions like:
 * "Posting tomorrow at 2:00 PM", "Published yesterday at 3:00 PM"
 */
export function formatActivityTimeDescription(
  startedAt: string,
  endedAt: string,
  activityType: ActivityType,
): string {
  const start = parseBackendTimestamp(startedAt);
  const end = parseBackendTimestamp(endedAt);

  const isSameTime = start.getTime() === end.getTime();

  if (isSameTime) {
    return formatRelativeDate(start, activityType);
  }

  const verb = getVerb(activityType, start);

  // Range: same day → "Posting on Feb 27, 2:00 PM – 4:00 PM"
  if (isSameDay(start, end)) {
    return `${verb} on ${format(start, "MMM d")}, ${format(start, "h:mm a")} – ${format(end, "h:mm a")}`;
  }

  // Range: different days → "Posting on Feb 27, 2:00 PM – Feb 28, 3:00 PM"
  return `${verb} on ${format(start, "MMM d, h:mm a")} – ${format(end, "MMM d, h:mm a")}`;
}

function getVerb(activityType: ActivityType, date: Date): string {
  const verbs = ACTIVITY_VERBS[activityType];
  if (!verbs) return isFuture(date) ? "Scheduled" : "Completed";
  return isFuture(date) ? verbs.future : verbs.past;
}

function formatRelativeDate(date: Date, activityType: ActivityType): string {
  const verb = getVerb(activityType, date);
  const timeStr = format(date, "h:mm a");

  if (isToday(date)) return `${verb} today at ${timeStr}`;
  if (isTomorrow(date)) return `${verb} tomorrow at ${timeStr}`;
  if (isYesterday(date)) return `${verb} yesterday at ${timeStr}`;

  return `${verb} on ${format(date, "MMM d")} at ${timeStr}`;
}
