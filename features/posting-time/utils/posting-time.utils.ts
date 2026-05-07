/**
 * Posting Time Utilities
 * Helper functions for converting UTC posting times to local time
 */

export interface LocalPostingTime {
  dayOfWeek: number; // Local day: 0-6, 0=Sunday
  hour: number; // Local hour: 0-23
}

/**
 * Convert UTC dayOfWeek and hourUtc to local time
 * @param dayOfWeek - UTC day of week (0=Sunday, 1=Monday, ... 6=Saturday)
 * @param hourUtc - UTC hour (0-23)
 * @returns Local day of week and hour
 */
export function convertUtcToLocalTime(
  dayOfWeek: number,
  hourUtc: number
): LocalPostingTime {
  const now = new Date();
  const currentDayOfWeek = now.getUTCDay();
  let daysUntil = dayOfWeek - currentDayOfWeek;
  if (daysUntil < 0) daysUntil += 7;

  const utcDate = new Date(now);
  utcDate.setUTCDate(utcDate.getUTCDate() + daysUntil);
  utcDate.setUTCHours(hourUtc, 0, 0, 0);

  return {
    dayOfWeek: utcDate.getDay(),
    hour: utcDate.getHours(),
  };
}

/**
 * Check if a scheduled time matches a recommended posting time
 * @param scheduledTime - The scheduled time as Date or ISO string
 * @param dayOfWeek - UTC day of week from API
 * @param hourUtc - UTC hour from API
 * @returns true if the scheduled time matches the recommended time
 */
export function isScheduledTimeMatchingRecommendation(
  scheduledTime: Date | string,
  dayOfWeek: number,
  hourUtc: number
): boolean {
  const scheduled = typeof scheduledTime === "string"
    ? new Date(scheduledTime)
    : scheduledTime;

  const scheduledLocalDay = scheduled.getDay();
  const scheduledLocalHour = scheduled.getHours();

  const recommended = convertUtcToLocalTime(dayOfWeek, hourUtc);

  return (
    scheduledLocalDay === recommended.dayOfWeek &&
    scheduledLocalHour === recommended.hour
  );
}

/**
 * Check if a calendar slot matches any recommended posting time
 * @param slotDayOfWeek - Local day of week for the slot (0-6)
 * @param slotHour - Local hour for the slot (0-23)
 * @param postingTimes - Array of posting time recommendations from API
 * @returns true if the slot matches any recommendation
 */
export function isSlotRecommended(
  slotDayOfWeek: number,
  slotHour: number,
  postingTimes: Array<{ dayOfWeek: number; hourUtc: number }>
): boolean {
  if (!postingTimes || postingTimes.length === 0) return false;

  return postingTimes.some((t) => {
    const local = convertUtcToLocalTime(t.dayOfWeek, t.hourUtc);
    return local.dayOfWeek === slotDayOfWeek && local.hour === slotHour;
  });
}

/**
 * Get recommended local hours for a specific day
 * @param targetDayOfWeek - Local day of week to filter by (0-6)
 * @param postingTimes - Array of posting time recommendations from API
 * @returns Array of local hours that are recommended for the given day
 */
export function getRecommendedHoursForDay(
  targetDayOfWeek: number,
  postingTimes: Array<{ dayOfWeek: number; hourUtc: number }>
): number[] {
  if (!postingTimes || postingTimes.length === 0) return [];

  const localHours: number[] = [];

  postingTimes.forEach((t) => {
    const local = convertUtcToLocalTime(t.dayOfWeek, t.hourUtc);
    if (local.dayOfWeek === targetDayOfWeek) {
      localHours.push(local.hour);
    }
  });

  return localHours;
}
