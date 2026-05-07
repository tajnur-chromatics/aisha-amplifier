"use client";

import type { AishaScheduler } from "@/features/aisha-scheduler/types";
import { CALENDAR_HOURS } from "@/features/calendar/types";
import { formatDayHeader, isToday } from "@/features/calendar/utils/calendar-helpers";
import { cn } from "@/lib/utils";
import { CalendarHourSlot } from "./calendar-hour-slot";

interface CalendarDayColumnProps {
  date: Date;
  posts: Record<number, AishaScheduler[]>; // Posts grouped by hour
  activePostId: number | null;
  showHeader?: boolean;
  onPostClick: (post: AishaScheduler) => void;
  onSlotClick: (date: Date, hour: number) => void;
}

export function CalendarDayColumn({
  date,
  posts,
  activePostId,
  showHeader = true,
  onPostClick,
  onSlotClick,
}: CalendarDayColumnProps) {
  const { day, date: dateNum } = formatDayHeader(date);
  const isCurrentDay = isToday(date);

  return (
    <div className="flex flex-col min-w-0">
      {/* Day header - only show if showHeader is true */}
      {showHeader && (
        <div
          className={cn(
            "h-12 flex flex-col items-center justify-center border-b border-r",
            isCurrentDay ? "bg-primary/5" : "bg-background",
          )}
        >
          <span className="text-xs text-muted-foreground">{day}</span>
          <span
            className={cn(
              "text-sm font-medium",
              isCurrentDay && "bg-primary text-white rounded-full w-6 h-6 flex items-center justify-center",
            )}
          >
            {dateNum}
          </span>
        </div>
      )}

      {/* Hour slots */}
      <div className="flex flex-col">
        {CALENDAR_HOURS.map((hour) => (
          <CalendarHourSlot
            key={hour}
            date={date}
            hour={hour}
            posts={posts[hour] || []}
            activePostId={activePostId}
            onPostClick={onPostClick}
            onSlotClick={onSlotClick}
          />
        ))}
      </div>
    </div>
  );
}
