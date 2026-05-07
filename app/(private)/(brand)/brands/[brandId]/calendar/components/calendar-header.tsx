"use client";

import { format } from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { CalendarView } from "@/features/calendar/types";
import { cn } from "@/lib/utils";
import type { CalendarFilters, CalendarTabId } from "../types";
import { CalendarTabNav } from "./calendar-tab-nav";
import { CalendarViewDropdown } from "./calendar-view-dropdown";
import { OptimizeCalendarDialog } from "./optimize-calendar-dialog";

interface CalendarHeaderProps {
  currentDate: Date;
  view: CalendarView;
  monthLabel: string;
  weekRange: string;
  activeTab: CalendarTabId;
  onTabChange: (tab: CalendarTabId) => void;
  filters: CalendarFilters;
  onFiltersChange: (filters: CalendarFilters) => void;
  onPrevious: () => void;
  onNext: () => void;
  onViewChange: (view: CalendarView) => void;
  onToday: () => void;
  onDateSelect: (date: Date) => void;
}

export function CalendarHeader({
  currentDate,
  view,
  monthLabel,
  weekRange,
  activeTab,
  onTabChange,
  filters: _filters,
  onFiltersChange: _onFiltersChange,
  onPrevious,
  onNext,
  onViewChange,
  onToday,
  onDateSelect: _onDateSelect,
}: CalendarHeaderProps) {
  const [optimizeDialogOpen, setOptimizeDialogOpen] = useState(false);
  const isAiPlanning = activeTab === "ai-planning";

  return (
    <>
      <div className={cn("rounded-xl bg-[#F6F6F6] dark:bg-card p-3", isAiPlanning && "mb-2")}>
        {/* === Desktop (xl+): Single row with all controls === */}
        <div className={cn("hidden xl:flex items-center gap-3", isAiPlanning ? "justify-center" : "justify-between")}>
          {/* Left: Date nav - hidden for AI Planning */}
          {!isAiPlanning && (
            <div className="flex items-center gap-3">
              <div className="flex items-center bg-background dark:bg-accent rounded-xl overflow-hidden h-11">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={onPrevious}
                  className="h-full w-[2.6875rem] rounded-none border-r border-border hover:bg-muted cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <button
                  onClick={onToday}
                  className="px-3 h-full font-medium text-sm hover:bg-muted transition-colors whitespace-nowrap cursor-pointer"
                >
                  {view === "week" ? weekRange : view === "day" ? format(currentDate, "MMM d, yyyy") : monthLabel}
                </button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={onNext}
                  className="h-full w-[2.6875rem] rounded-none border-l border-border hover:bg-muted cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}

          {/* Center: Tab Navigation */}
          <CalendarTabNav activeTab={activeTab} onTabChange={onTabChange} />

          {/* Right: View dropdown + AI CTA - hidden for AI Planning */}
          {!isAiPlanning && (
            <div className="flex items-center gap-3">
              <CalendarViewDropdown view={view} onViewChange={onViewChange} />
            </div>
          )}
        </div>

        {/* === Mobile/Tablet (< xl): Multi-row layout === */}
        <div className="xl:hidden space-y-3">
          {/* Row 1: Date navigation + View dropdown - hidden for AI Planning */}
          {!isAiPlanning && (
            <div className="flex items-center gap-3">
              <div className="flex-1 flex items-center bg-background dark:bg-accent rounded-xl overflow-hidden h-11 min-w-0">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={onPrevious}
                  className="h-full w-[2.6875rem] rounded-none border-r border-border hover:bg-muted shrink-0 cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <button
                  onClick={onToday}
                  className="flex-1 px-2 h-full font-medium text-sm hover:bg-muted transition-colors whitespace-nowrap text-center cursor-pointer"
                >
                  {view === "week" ? weekRange : view === "day" ? format(currentDate, "MMM d, yyyy") : monthLabel}
                </button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={onNext}
                  className="h-full w-[2.6875rem] rounded-none border-l border-border hover:bg-muted shrink-0 cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
              <CalendarViewDropdown view={view} onViewChange={onViewChange} />
            </div>
          )}

          {/* Row 2: Tab navigation (full width, buttons centered) */}
          <CalendarTabNav activeTab={activeTab} onTabChange={onTabChange} centered />
        </div>
      </div>

      {/* Optimize Calendar Dialog */}
      <OptimizeCalendarDialog open={optimizeDialogOpen} onOpenChange={setOptimizeDialogOpen} />
    </>
  );
}
