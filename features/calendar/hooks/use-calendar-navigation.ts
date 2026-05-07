"use client";

import { useState, useCallback, useMemo } from "react";
import type { CalendarView, CalendarNavigation } from "../types";
import {
  getWeekDays,
  getMonthDays,
  getWeekRangeLabel,
  getMonthLabel,
  getPreviousPeriod,
  getNextPeriod,
} from "../utils/calendar-helpers";

export function useCalendarNavigation(
  initialDate: Date = new Date(),
  initialView: CalendarView = "week"
): CalendarNavigation {
  const [currentDate, setCurrentDate] = useState<Date>(initialDate);
  const [view, setView] = useState<CalendarView>(initialView);

  // Computed values
  const weekDays = useMemo(() => getWeekDays(currentDate), [currentDate]);
  const daysInMonth = useMemo(() => getMonthDays(currentDate), [currentDate]);
  const monthLabel = useMemo(() => getMonthLabel(currentDate), [currentDate]);
  const weekRange = useMemo(() => getWeekRangeLabel(currentDate), [currentDate]);

  // Navigation actions
  const goToToday = useCallback(() => {
    setCurrentDate(new Date());
  }, []);

  const goToPrevious = useCallback(() => {
    setCurrentDate((prev) => getPreviousPeriod(prev, view));
  }, [view]);

  const goToNext = useCallback(() => {
    setCurrentDate((prev) => getNextPeriod(prev, view));
  }, [view]);

  const handleSetView = useCallback((newView: CalendarView) => {
    setView(newView);
  }, []);

  const handleSetDate = useCallback((date: Date) => {
    setCurrentDate(date);
  }, []);

  return {
    currentDate,
    view,
    weekDays,
    daysInMonth,
    monthLabel,
    weekRange,
    goToToday,
    goToPrevious,
    goToNext,
    setView: handleSetView,
    setDate: handleSetDate,
  };
}
