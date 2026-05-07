"use client";

import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { getAdvanceContentRequests } from "../services/advance-content-request.service";
import type { WeeklyPlanDayGroup } from "../types";

interface CalendarDateParts {
  year: number;
  month: number;
  day: number;
}

function parseCalendarDate(dateString: string): CalendarDateParts | null {
  const dateOnlyMatch = /^(\d{4})-(\d{2})-(\d{2})/.exec(dateString);
  if (dateOnlyMatch) {
    const [, year, month, day] = dateOnlyMatch;
    return {
      year: Number(year),
      month: Number(month),
      day: Number(day),
    };
  }

  const parsedDate = new Date(dateString);
  if (Number.isNaN(parsedDate.getTime())) return null;

  return {
    year: parsedDate.getFullYear(),
    month: parsedDate.getMonth() + 1,
    day: parsedDate.getDate(),
  };
}

function getCalendarDateKey(dateString: string): string | null {
  const parts = parseCalendarDate(dateString);
  if (!parts) return null;

  return `${parts.year}-${String(parts.month).padStart(2, "0")}-${String(parts.day).padStart(2, "0")}`;
}

function buildCalendarDisplayDate(dateString: string): Date | null {
  const parts = parseCalendarDate(dateString);
  if (!parts) return null;

  return new Date(parts.year, parts.month - 1, parts.day, 12);
}

function formatDayLabel(dateString: string): string {
  const displayDate = buildCalendarDisplayDate(dateString);
  if (!displayDate) return "Unknown";

  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const isSameLocalDay = (left: Date, right: Date) =>
    left.getFullYear() === right.getFullYear() &&
    left.getMonth() === right.getMonth() &&
    left.getDate() === right.getDate();

  if (isSameLocalDay(displayDate, today)) {
    return `Today - ${displayDate.toLocaleDateString("en-US", {
      weekday: "long",
      month: "short",
      day: "numeric",
    })}`;
  }
  if (isSameLocalDay(displayDate, tomorrow)) {
    return `Tomorrow - ${displayDate.toLocaleDateString("en-US", {
      weekday: "long",
      month: "short",
      day: "numeric",
    })}`;
  }
  return displayDate.toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
  });
}

function getWeekDateRange(): { startDate: string; endDate: string } {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const end = new Date(start);
  end.setDate(end.getDate() + 7);

  return {
    startDate: start.toISOString(),
    endDate: end.toISOString(),
  };
}

export function useWeeklyPlan(brandId: number) {
  const { startDate, endDate } = getWeekDateRange();

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["weekly-plan", brandId, startDate, endDate],
    queryFn: () =>
      getAdvanceContentRequests({
        BrandId: brandId,
        StartDate: startDate,
        EndDate: endDate,
        PageSize: 50,
      }),
    enabled: !!brandId,
    staleTime: 5 * 60 * 1000,
  });

  const dayGroups = useMemo((): WeeklyPlanDayGroup[] => {
    const items = data?.data ?? [];
    if (items.length === 0) return [];

    const dayMap = new Map<string, typeof items>();

    for (const item of items) {
      const dayKey = getCalendarDateKey(item.targetDate);
      if (!dayKey) continue;

      if (!dayMap.has(dayKey)) {
        dayMap.set(dayKey, []);
      }
      dayMap.get(dayKey)!.push(item);
    }

    return [...dayMap.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([, dayItems]) => ({
        label: formatDayLabel(dayItems[0].targetDate),
        date: dayItems[0].targetDate,
        items: dayItems,
      }));
  }, [data]);

  return {
    dayGroups,
    // Depend on API pagination metadata when present so the count reflects the full result set.
    totalCount: data?.pagination?.totalItems ?? data?.data?.length ?? 0,
    pagination: data?.pagination,
    isLoading,
    isError,
    error,
  };
}
