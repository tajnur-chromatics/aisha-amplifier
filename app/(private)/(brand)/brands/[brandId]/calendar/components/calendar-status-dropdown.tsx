"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type StatusFilter = "all" | "published" | "scheduled";

interface CalendarStatusDropdownProps {
  status: StatusFilter;
  onStatusChange: (status: StatusFilter) => void;
}

const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "All Posts" },
  { value: "published", label: "Published" },
  { value: "scheduled", label: "Scheduled" },
];

export function CalendarStatusDropdown({
  status,
  onStatusChange,
}: CalendarStatusDropdownProps) {
  return (
    <Select value={status} onValueChange={(v) => onStatusChange(v as StatusFilter)}>
      <SelectTrigger className="w-auto !h-11 rounded-xl bg-background dark:bg-accent border-none shadow-none text-sm font-medium">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {STATUS_OPTIONS.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
