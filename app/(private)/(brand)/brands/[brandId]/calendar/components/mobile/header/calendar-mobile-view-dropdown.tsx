"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { CalendarView } from "@/features/calendar/types";

interface CalendarMobileViewDropdownProps {
  view: CalendarView;
  onViewChange: (view: CalendarView) => void;
}

const VIEW_OPTIONS: { value: CalendarView; label: string }[] = [
  { value: "day", label: "Daily" },
  { value: "week", label: "Weekly" },
  { value: "month", label: "Monthly" },
];

export function CalendarMobileViewDropdown({
  view,
  onViewChange,
}: CalendarMobileViewDropdownProps) {
  return (
    <Select value={view} onValueChange={(v) => onViewChange(v as CalendarView)}>
      <SelectTrigger className="h-9 px-3 rounded-full bg-white/40 dark:bg-muted/50 border border-border shadow-none text-xs font-semibold cursor-pointer gap-1 min-w-0 w-auto">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {VIEW_OPTIONS.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
