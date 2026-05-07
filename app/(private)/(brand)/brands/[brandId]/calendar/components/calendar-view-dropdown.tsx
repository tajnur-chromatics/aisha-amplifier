"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { CalendarView } from "@/features/calendar/types";

interface CalendarViewDropdownProps {
  view: CalendarView;
  onViewChange: (view: CalendarView) => void;
}

const VIEW_OPTIONS: { value: CalendarView; label: string }[] = [
  { value: "day", label: "Daily" },
  { value: "week", label: "Weekly" },
  { value: "month", label: "Monthly" },
];

export function CalendarViewDropdown({
  view,
  onViewChange,
}: CalendarViewDropdownProps) {
  return (
    <Select value={view} onValueChange={(v) => onViewChange(v as CalendarView)}>
      <SelectTrigger className="w-[170px] min-w-[170px] max-w-[170px] !h-11 rounded-xl bg-background dark:bg-accent border-none shadow-none text-sm font-medium cursor-pointer overflow-hidden">
        <SelectValue className="truncate" />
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
