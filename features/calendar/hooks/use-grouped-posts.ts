// ========================
// features/calendar/hooks/use-grouped-posts.ts
// ========================

"use client";

import { useMemo } from "react";
import { isWithinInterval, getHours, getMinutes } from "date-fns";
import type { AishaScheduler } from "@/features/aisha-scheduler/types";
import type { GroupedPosts, DayGroupedPosts } from "../types";
import { DAY_VIEW_MINUTE_INTERVAL } from "../types";
import {
  formatDateKey,
  getWeekBounds,
  getMonthBounds,
  getDayBounds,
  getMinuteSlot,
} from "../utils/calendar-helpers";
import { ensureUtcTimestamp } from "@/utils/date";

interface UseGroupedPostsOptions {
  schedules: AishaScheduler[] | undefined;
  startDate: Date;
  endDate: Date;
}

/**
 * Groups scheduled posts by date and hour for calendar display
 * Returns: { "2025-11-28": { 9: [post1, post2], 11: [post3] } }
 */
export function useGroupedPosts({
  schedules,
  startDate,
  endDate,
}: UseGroupedPostsOptions): GroupedPosts {
  return useMemo(() => {
    if (!schedules || schedules.length === 0) {
      return {};
    }

    const grouped: GroupedPosts = {};

    schedules.forEach((schedule) => {
      const postDate = new Date(ensureUtcTimestamp(schedule.whenToPublish));

      if (!isWithinInterval(postDate, { start: startDate, end: endDate })) {
        return;
      }

      const dateKey = formatDateKey(postDate);
      const hour = getHours(postDate);

      if (!grouped[dateKey]) {
        grouped[dateKey] = {};
      }
      if (!grouped[dateKey][hour]) {
        grouped[dateKey][hour] = [];
      }

      grouped[dateKey][hour].push(schedule);
    });

    return grouped;
  }, [schedules, startDate, endDate]);
}

/**
 * Helper hook for week view - automatically calculates week bounds
 */
export function useWeekGroupedPosts(
  schedules: AishaScheduler[] | undefined,
  currentDate: Date
): GroupedPosts {
  const { start, end } = getWeekBounds(currentDate);
  return useGroupedPosts({ schedules, startDate: start, endDate: end });
}

/**
 * Helper hook for month view - automatically calculates month bounds
 */
export function useMonthGroupedPosts(
  schedules: AishaScheduler[] | undefined,
  currentDate: Date
): GroupedPosts {
  const { start, end } = getMonthBounds(currentDate);
  return useGroupedPosts({ schedules, startDate: start, endDate: end });
}

/**
 * Get posts for a specific date and hour
 */
export function getPostsForSlot(
  groupedPosts: GroupedPosts,
  date: Date,
  hour: number
): AishaScheduler[] {
  const dateKey = formatDateKey(date);
  return groupedPosts[dateKey]?.[hour] ?? [];
}

/**
 * Get all posts for a specific date (all hours)
 */
export function getPostsForDate(
  groupedPosts: GroupedPosts,
  date: Date
): AishaScheduler[] {
  const dateKey = formatDateKey(date);
  const hourGroups = groupedPosts[dateKey];

  if (!hourGroups) return [];

  return Object.values(hourGroups).flat();
}

/**
 * Count posts for a specific date
 */
export function countPostsForDate(groupedPosts: GroupedPosts, date: Date): number {
  return getPostsForDate(groupedPosts, date).length;
}

/**
 * Groups scheduled posts by date, hour, and minute slot for day view
 */
export function useDayGroupedPosts(
  schedules: AishaScheduler[] | undefined,
  currentDate: Date
): DayGroupedPosts {
  const { start, end } = getDayBounds(currentDate);

  return useMemo(() => {
    if (!schedules || schedules.length === 0) {
      return {};
    }

    const grouped: DayGroupedPosts = {};

    schedules.forEach((schedule) => {
      const postDate = new Date(ensureUtcTimestamp(schedule.whenToPublish));

      if (!isWithinInterval(postDate, { start, end })) {
        return;
      }

      const dateKey = formatDateKey(postDate);
      const hour = getHours(postDate);
      const minute = getMinuteSlot(getMinutes(postDate), DAY_VIEW_MINUTE_INTERVAL);

      if (!grouped[dateKey]) {
        grouped[dateKey] = {};
      }
      if (!grouped[dateKey][hour]) {
        grouped[dateKey][hour] = {};
      }
      if (!grouped[dateKey][hour][minute]) {
        grouped[dateKey][hour][minute] = [];
      }

      grouped[dateKey][hour][minute].push(schedule);
    });

    return grouped;
  }, [schedules, start, end]);
}

/**
 * Get posts for a specific date, hour, and minute slot (for day view)
 */
export function getPostsForDaySlot(
  groupedPosts: DayGroupedPosts,
  date: Date,
  hour: number,
  minute: number
): AishaScheduler[] {
  const dateKey = formatDateKey(date);
  return groupedPosts[dateKey]?.[hour]?.[minute] ?? [];
}