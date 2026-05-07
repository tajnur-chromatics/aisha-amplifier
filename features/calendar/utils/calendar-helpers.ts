import {
  startOfWeek,
  endOfWeek,
  addWeeks,
  subWeeks,
  addDays,
  subDays,
  addMonths,
  subMonths,
  startOfMonth,
  endOfMonth,
  startOfDay,
  endOfDay,
  eachDayOfInterval,
  format,
  getHours,
  getMinutes,
  setHours,
  setMinutes,
  setSeconds,
  isToday,
  isSameDay,
  isSameMonth,
  isWithinInterval,
  getDay,
} from "date-fns";

import { WEEK_STARTS_ON, DAY_VIEW_MINUTE_INTERVAL, type CalendarView } from "../types";

/**
 * Get all days in a week starting from configured day (Monday by default)
 */
export function getWeekDays(date: Date): Date[] {
  const start = startOfWeek(date, { weekStartsOn: WEEK_STARTS_ON });
  return eachDayOfInterval({
    start,
    end: addDays(start, 6),
  });
}

/**
 * Get all days in a month
 */
export function getMonthDays(date: Date): Date[] {
  return eachDayOfInterval({
    start: startOfMonth(date),
    end: endOfMonth(date),
  });
}

/**
 * Get week range label (e.g., "Nov 20 - Nov 26")
 */
export function getWeekRangeLabel(date: Date): string {
  const start = startOfWeek(date, { weekStartsOn: WEEK_STARTS_ON });
  const end = endOfWeek(date, { weekStartsOn: WEEK_STARTS_ON });

  const startMonth = format(start, "MMM");
  const endMonth = format(end, "MMM");
  const startDay = format(start, "d");
  const endDay = format(end, "d");

  if (startMonth === endMonth) {
    return `${startMonth} ${startDay} - ${endDay}`;
  }
  return `${startMonth} ${startDay} - ${endMonth} ${endDay}`;
}

/**
 * Get month label (e.g., "Nov 2025")
 */
export function getMonthLabel(date: Date): string {
  return format(date, "MMM yyyy");
}

/**
 * Navigate to previous period based on view
 */
export function getPreviousPeriod(date: Date, view: CalendarView): Date {
  switch (view) {
    case "day":
      return subDays(date, 1);
    case "week":
      return subWeeks(date, 1);
    case "month":
      return subMonths(date, 1);
    default:
      return date;
  }
}

/**
 * Navigate to next period based on view
 */
export function getNextPeriod(date: Date, view: CalendarView): Date {
  switch (view) {
    case "day":
      return addDays(date, 1);
    case "week":
      return addWeeks(date, 1);
    case "month":
      return addMonths(date, 1);
    default:
      return date;
  }
}

/**
 * Get the start and end of a week
 */
export function getWeekBounds(date: Date): { start: Date; end: Date } {
  return {
    start: startOfWeek(date, { weekStartsOn: WEEK_STARTS_ON }),
    end: endOfWeek(date, { weekStartsOn: WEEK_STARTS_ON }),
  };
}

/**
 * Get the start and end of a month
 */
export function getMonthBounds(date: Date): { start: Date; end: Date } {
  const monthStart = startOfMonth(date);
  const monthEnd = endOfMonth(date);

  // Use the full calendar grid range so adjacent-month days also have data
  return {
    start: startOfWeek(monthStart, { weekStartsOn: WEEK_STARTS_ON }),
    end: endOfWeek(monthEnd, { weekStartsOn: WEEK_STARTS_ON }),
  };
}

/**
 * Check if a date is within a given week
 */
export function isDateInWeek(date: Date, weekDate: Date): boolean {
  const { start, end } = getWeekBounds(weekDate);
  return isWithinInterval(date, { start, end });
}

/**
 * Format date for display in day header (e.g., "Mon 20")
 */
export function formatDayHeader(date: Date): { day: string; date: string } {
  return {
    day: format(date, "EEE"), // Mon, Tue, etc.
    date: format(date, "d"), // 20, 21, etc.
  };
}

/**
 * Create a date with specific hour (for scheduling)
 */
export function createDateWithHour(date: Date, hour: number): Date {
  let newDate = setHours(date, hour);
  newDate = setMinutes(newDate, 0);
  newDate = setSeconds(newDate, 0);
  return newDate;
}

/**
 * Get hour from a date
 */
export function getHourFromDate(date: Date): number {
  return getHours(date);
}

/**
 * Format date key for grouping (e.g., "2025-11-28")
 */
export function formatDateKey(date: Date): string {
  return format(date, "yyyy-MM-dd");
}

/**
 * Check if date is today
 */
export { isToday, isSameDay };

/**
 * Check if a date is in the current week
 */
export function isCurrentWeek(date: Date): boolean {
  const today = new Date();
  const { start, end } = getWeekBounds(today);
  return isWithinInterval(date, { start, end });
}

/**
 * Calendar grid day item for month view
 */
export interface CalendarGridDay {
  date: Date;
  isCurrentMonth: boolean;
}

/**
 * Get all days needed for the month view grid (includes padding from prev/next months)
 * Returns 35 or 42 days (5 or 6 rows) to fill the calendar grid
 */
export function getCalendarGridDays(date: Date): CalendarGridDay[] {
  const monthStart = startOfMonth(date);
  const monthEnd = endOfMonth(date);

  // Get the first day of the grid (Monday of the week containing month start)
  const gridStart = startOfWeek(monthStart, { weekStartsOn: WEEK_STARTS_ON });

  // Get the last day of the grid (Sunday of the week containing month end)
  const gridEnd = endOfWeek(monthEnd, { weekStartsOn: WEEK_STARTS_ON });

  // Generate all days in the grid
  const allDays = eachDayOfInterval({ start: gridStart, end: gridEnd });

  // Map to include isCurrentMonth flag
  return allDays.map((day) => ({
    date: day,
    isCurrentMonth: isSameMonth(day, date),
  }));
}

/**
 * Get the start and end of a single day
 */
export function getDayBounds(date: Date): { start: Date; end: Date } {
  return {
    start: startOfDay(date),
    end: endOfDay(date),
  };
}

/**
 * Get the minute slot for a given minute value
 * Rounds down to the nearest interval
 * e.g., with 15min interval: 7 → 0, 23 → 15, 47 → 45
 */
export function getMinuteSlot(minutes: number, interval: number = DAY_VIEW_MINUTE_INTERVAL): number {
  return Math.floor(minutes / interval) * interval;
}

/**
 * Create a date with specific hour and minute (for day view scheduling)
 */
export function createDateWithHourAndMinute(date: Date, hour: number, minute: number): Date {
  let newDate = setHours(date, hour);
  newDate = setMinutes(newDate, minute);
  newDate = setSeconds(newDate, 0);
  return newDate;
}

/**
 * Get minute from a date
 */
export function getMinuteFromDate(date: Date): number {
  return getMinutes(date);
}

/**
 * Check if a given date/hour/minute slot is in the past
 * Used to prevent drag-and-drop rescheduling to past time slots
 */
export function isPastSlot(date: Date, hour: number, minute: number = 0): boolean {
  const now = new Date();
  const slotTime = setSeconds(setMinutes(setHours(date, hour), minute), 0);
  return slotTime < now;
}

/**
 * Check if a given hour and minute slot is the current time slot
 */
export function isCurrentTimeSlot(hour: number, minute: number, interval: number = DAY_VIEW_MINUTE_INTERVAL): boolean {
  const now = new Date();
  const currentHour = now.getHours();
  const currentMinuteSlot = getMinuteSlot(now.getMinutes(), interval);
  return currentHour === hour && currentMinuteSlot === minute;
}
