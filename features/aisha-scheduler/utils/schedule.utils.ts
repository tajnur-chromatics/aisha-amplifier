import { convertUtcToLocalTime } from "@/features/posting-time/utils/posting-time.utils";
import type { PostingTimeResponse } from "@/features/posting-time/types";

/** Compute next occurrence of a UTC (dayOfWeek, hourUtc) from now */
export function getNextOccurrence(dayOfWeek: number, hourUtc: number): Date {
  const now = new Date();
  const currentDayUtc = now.getUTCDay();
  let daysUntil = dayOfWeek - currentDayUtc;
  if (daysUntil < 0) daysUntil += 7;

  const target = new Date(now);
  target.setUTCDate(target.getUTCDate() + daysUntil);
  target.setUTCHours(hourUtc, 0, 0, 0);

  // If the time is in the past, push to next week
  if (target <= now) {
    target.setUTCDate(target.getUTCDate() + 7);
  }
  return target;
}

/** Find the closest AI-suggested time to a given date (by time-of-day) */
export function findClosestAiTime(
  targetDate: Date,
  postingTimes: PostingTimeResponse[],
): PostingTimeResponse | null {
  if (!postingTimes.length) return null;

  let closest: PostingTimeResponse | null = null;
  let closestDiff = Infinity;

  for (const pt of postingTimes) {
    const targetMinutes = targetDate.getHours() * 60 + targetDate.getMinutes();
    const local = convertUtcToLocalTime(pt.dayOfWeek, pt.hourUtc);
    const ptMinutes = local.hour * 60;
    const diff = Math.abs(targetMinutes - ptMinutes);
    const wrappedDiff = Math.min(diff, 1440 - diff);

    if (wrappedDiff < closestDiff) {
      closestDiff = wrappedDiff;
      closest = pt;
    }
  }

  return closest;
}
