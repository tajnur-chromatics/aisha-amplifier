"use client";

import { format } from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { CalendarTabId } from "@/app/(private)/(brand)/brands/[brandId]/calendar/types";
import type { CalendarView } from "@/features/calendar/types";
import { cn } from "@/lib/utils";
import { CalendarMobileTabNav } from "./calendar-mobile-tab-nav";
import { CalendarMobileViewDropdown } from "./calendar-mobile-view-dropdown";

interface CalendarMobileHeaderProps {
  currentDate: Date;
  view: CalendarView;
  monthLabel: string;
  weekRange: string;
  activeTab: CalendarTabId;
  onTabChange: (tab: CalendarTabId) => void;
  onPrevious: () => void;
  onNext: () => void;
  onViewChange: (view: CalendarView) => void;
  onToday: () => void;
}

export function CalendarMobileHeader({
  currentDate,
  view,
  monthLabel,
  weekRange,
  activeTab,
  onTabChange,
  onPrevious,
  onNext,
  onViewChange,
  onToday,
}: CalendarMobileHeaderProps) {
  // Date label changes based on view
  const dateLabel = view === "week" ? weekRange : view === "day" ? format(currentDate, "EEEE, MMM d") : monthLabel;

  return (
    <div className={cn("bg-background dark:bg-card", activeTab === "ai-planning" && "rounded-b-xl overflow-hidden")}>
      {/* Row 1: Nav arrows + Date + View dropdown + Add button */}
      <div
        className={cn(
          "py-3 flex items-center justify-between transition-all duration-300",
          activeTab === "ai-planning"
            ? "opacity-0 scale-95 pointer-events-none invisible h-0 py-0"
            : "opacity-100 scale-100 visible",
        )}
      >
        <div className="flex items-center gap-1">
          <button
            onClick={onPrevious}
            aria-label="Previous"
            className="p-1.5 rounded-full hover:bg-muted transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5 text-muted-foreground" />
          </button>
          <button onClick={onToday} aria-label="Go to today" className="cursor-pointer">
            <h1 className="text-lg font-medium text-foreground whitespace-nowrap">{dateLabel}</h1>
          </button>
          <button
            onClick={onNext}
            aria-label="Next"
            className="p-1.5 rounded-full hover:bg-muted transition-colors cursor-pointer"
          >
            <ChevronRight className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>

        <div className="flex items-center gap-2.5 mr-3">
          <CalendarMobileViewDropdown view={view} onViewChange={onViewChange} />
        </div>
      </div>

      {/* Row 2: Tab navigation */}
      <div className="px-3 pb-3 rounded">
        <CalendarMobileTabNav activeTab={activeTab} onTabChange={onTabChange} />
      </div>
    </div>
  );
}
