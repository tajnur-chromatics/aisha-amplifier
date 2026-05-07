"use client";

import { CALENDAR_HOURS, formatHour } from "@/features/calendar/types";

interface CalendarTimeColumnProps {
  hourHeight?: number; // Height of each hour slot in pixels
  showHeader?: boolean; // Whether to show the header cell
}

export function CalendarTimeColumn({ hourHeight = 80, showHeader = true }: CalendarTimeColumnProps) {
  return (
    <div className="flex flex-col border-r bg-card sticky left-0 z-10">
      {/* Empty header cell to align with day headers */}
      {showHeader && <div className="h-12 border-b bg-card" />}

      {/* Hour labels */}
      <div className="flex flex-col">
        {CALENDAR_HOURS.map((hour) => (
          <div
            key={hour}
            className="flex items-start justify-end pr-3 pt-1 text-xs text-muted-foreground border-b"
            style={{ height: hourHeight }}
          >
            <span>{formatHour(hour)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
