"use client";

import type { AishaScheduler } from "@/features/aisha-scheduler/types";
import { cn } from "@/lib/utils";
import { ensureUtcTimestamp } from "@/utils/date";
import { format, isSameDay } from "date-fns";
import { CalendarOff } from "lucide-react";
import { useMemo } from "react";
import { CalendarMobilePostCard } from "./calendar-mobile-post-card";
import { CalendarMobilePostListSkeleton } from "./skeletons/calendar-mobile-post-card-skeleton";

interface CalendarMobileWeekViewProps {
  weekDays: Date[];
  selectedDay: Date;
  onDaySelect: (date: Date) => void;
  schedules: AishaScheduler[] | undefined;
  isLoading?: boolean;
  onPostClick: (post: AishaScheduler) => void;
}

function isToday(date: Date): boolean {
  return isSameDay(date, new Date());
}

export function CalendarMobileWeekView({
  weekDays,
  selectedDay,
  onDaySelect,
  schedules,
  isLoading,
  onPostClick,
}: CalendarMobileWeekViewProps) {
  // Filter posts for the selected day and sort by time
  const dayPosts = useMemo(() => {
    if (!schedules) return [];
    return schedules
      .filter((s) => {
        const postDate = new Date(ensureUtcTimestamp(s.whenToPublish));
        return isSameDay(postDate, selectedDay);
      })
      .sort((a, b) => {
        const dateA = new Date(ensureUtcTimestamp(a.whenToPublish)).getTime();
        const dateB = new Date(ensureUtcTimestamp(b.whenToPublish)).getTime();
        return dateA - dateB;
      });
  }, [schedules, selectedDay]);

  // Group posts by hour for time labels
  const groupedByHour = useMemo(() => {
    const groups: { hour: string; posts: AishaScheduler[] }[] = [];
    let currentHourLabel = "";

    dayPosts.forEach((post) => {
      const postDate = new Date(ensureUtcTimestamp(post.whenToPublish));
      const hourLabel = format(postDate, "h:00 a");

      if (hourLabel !== currentHourLabel) {
        currentHourLabel = hourLabel;
        groups.push({ hour: hourLabel, posts: [post] });
      } else {
        groups[groups.length - 1].posts.push(post);
      }
    });

    return groups;
  }, [dayPosts]);

  return (
    <div className="flex flex-col h-full">
      {/* Horizontal day picker */}
      <div className="flex items-center justify-around mt-2 py-3 z-20 rounded-xl bg-background dark:bg-card border-b border-border px-2 pb-3 gap-1 shadow-md overflow-x-auto no-scrollbar">
        {weekDays.map((day) => {
          const isSelected = isSameDay(day, selectedDay);
          const isTodayDate = isToday(day);

          return (
            <button
              key={day.toISOString()}
              onClick={() => onDaySelect(day)}
              className={cn(
                "flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-xl min-w-10 transition-all cursor-pointer",
                isSelected
                  ? "bg-primary text-white shadow-sm"
                  : isTodayDate
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-muted",
              )}
            >
              <span className="text-xs font-normal uppercase">
                {format(day, "EEE")}
              </span>
              <span className="text-sm font-medium leading-tight">
                {format(day, "d")}
              </span>
            </button>
          );
        })}
      </div>

      {/* Post list */}
      <div className="flex-1 overflow-y-auto bg-muted/30 dark:bg-background">
        {isLoading ? (
          <CalendarMobilePostListSkeleton count={3} />
        ) : groupedByHour.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
            <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mb-3">
              <CalendarOff className="h-6 w-6 text-muted-foreground" />
            </div>
            <p className="text-sm font-medium text-muted-foreground">
              No posts for {format(selectedDay, "EEEE, MMM d")}
            </p>
          </div>
        ) : (
          <div className="px-3 py-3 space-y-1">
            {groupedByHour.map((group) => (
              <div key={group.hour}>
                {/* Hour label */}
                <div className="py-2 px-1">
                  <span className="text-xs font-medium text-muted-foreground">
                    {group.hour}
                  </span>
                </div>
                {/* Posts in this hour */}
                <div className="space-y-3">
                  {group.posts.map((post) => (
                    <CalendarMobilePostCard
                      key={post.bentoSchedulerId}
                      post={post}
                      onClick={() => onPostClick(post)}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
