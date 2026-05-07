"use client";

import { useState, useMemo, useCallback } from "react";
import FacebookLogo from "@/assets/logos/facebook";
import InstagramLogo from "@/assets/logos/instagram";
import TikTokLogo from "@/assets/logos/tiktok";
import type { AishaScheduler } from "@/features/aisha-scheduler/types";
import { normalizePlatform } from "@/features/aisha-scheduler/types";
import type { GroupedPosts } from "@/features/calendar/types";
import { WEEK_DAYS } from "@/features/calendar/types";
import {
  getCalendarGridDays,
  isToday,
} from "@/features/calendar/utils/calendar-helpers";
import { getPostsForDate } from "@/features/calendar/hooks/use-grouped-posts";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";
import { CalendarMobileMonthSheet } from "./calendar-mobile-month-sheet";

interface CalendarMobileMonthViewProps {
  currentDate: Date;
  groupedPosts: GroupedPosts;
  schedules: AishaScheduler[] | undefined;
  isLoading?: boolean;
  onPostClick: (post: AishaScheduler) => void;
}

type PlatformKey = "instagram" | "facebook" | "tiktok";

const PLATFORM_LOGO_MAP: Record<
  PlatformKey,
  {
    Logo: React.FC<{ className?: string }>;
    bgClass: string;
  }
> = {
  instagram: {
    Logo: InstagramLogo,
    bgClass: "bg-pink-100 dark:bg-pink-900/40",
  },
  facebook: {
    Logo: FacebookLogo,
    bgClass: "bg-blue-100 dark:bg-blue-900/40",
  },
  tiktok: {
    Logo: TikTokLogo,
    bgClass: "bg-slate-100 dark:bg-slate-800/40",
  },
};

export function CalendarMobileMonthView({
  currentDate,
  groupedPosts,
  schedules,
  isLoading,
  onPostClick,
}: CalendarMobileMonthViewProps) {
  const [sheetDate, setSheetDate] = useState<Date | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);

  const gridDays = useMemo(
    () => getCalendarGridDays(currentDate),
    [currentDate],
  );

  const rowCount = Math.ceil(gridDays.length / 7);

  // Get unique platforms for a given date from the schedules
  const getPlatformsForDate = useCallback(
    (date: Date): PlatformKey[] => {
      const posts = getPostsForDate(groupedPosts, date);
      if (posts.length === 0) return [];

      const platforms = new Set<PlatformKey>();
      posts.forEach((post) => {
        platforms.add(normalizePlatform(post.platform));
      });
      return Array.from(platforms);
    },
    [groupedPosts],
  );

  const handleDayTap = useCallback((date: Date) => {
    setSheetDate(date);
    setSheetOpen(true);
  }, []);

  return (
    <>
      <div className="flex flex-col h-full relative mt-2 rounded-xl border border-border">
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center z-10 backdrop-blur-[2px]">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        )}

        {/* Day-of-week header */}
        <div className="grid grid-cols-7 rounded-t-xl bg-background dark:bg-card border-b border-border">
          {WEEK_DAYS.map((day) => (
            <div
              key={day}
              className="py-2.5 text-center text-xs font-medium text-muted-foreground"
            >
              {day}
            </div>
          ))}
        </div>

        {/* Calendar grid */}
        <div className="flex-1 overflow-y-auto bg-background dark:bg-card">
          <div
            className="grid grid-cols-7"
            style={{
              gridTemplateRows: `repeat(${rowCount}, minmax(80px, 1fr))`,
            }}
          >
            {gridDays.map(({ date, isCurrentMonth }) => {
              const isTodayDate = isToday(date);
              const platforms = getPlatformsForDate(date);
              const dayNumber = date.getDate();
              const postCount = getPostsForDate(groupedPosts, date).length;

              return (
                <button
                  key={date.toISOString()} aria-disabled="true"
                  onClick={() => postCount > 0 && handleDayTap(date)}
                  className={cn(
                    "border-r border-b border-border p-1.5 flex flex-col items-center transition-colors relative",
                    postCount > 0
                      ? "cursor-pointer active:bg-muted/50"
                      : "cursor-default",
                    !isCurrentMonth && "opacity-40",
                  )}
                >
                  {/* Day number */}
                  <span
                    className={cn(
                      "text-sm font-normal w-7 h-7 flex items-center justify-center mb-1",
                      isTodayDate &&
                        "bg-primary text-white rounded-full font-medium",
                      !isTodayDate && isCurrentMonth && "text-foreground",
                      !isTodayDate && !isCurrentMonth && "text-muted-foreground",
                    )}
                  >
                    {dayNumber}
                  </span>

                  {/* Platform badges */}
                  {platforms.length > 0 && (
                    <div className="flex items-center gap-1 flex-wrap justify-center mt-auto">
                      {platforms.map((platformKey) => {
                        const config = PLATFORM_LOGO_MAP[platformKey];
                        if (!config) return null;
                        const { Logo, bgClass } = config;
                        return (
                          <div
                            key={platformKey}
                            className={cn(
                              "w-4 h-4 rounded-full flex items-center justify-center",
                              bgClass,
                            )}
                          >
                            <Logo className="w-2.5 h-2.5" />
                          </div>
                        );
                      })}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom sheet for day detail */}
      <CalendarMobileMonthSheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        date={sheetDate}
        schedules={schedules}
        onPostClick={onPostClick}
      />
    </>
  );
}