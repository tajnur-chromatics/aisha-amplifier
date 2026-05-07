"use client";

import { CalendarIcon, ChevronDownIcon } from "lucide-react";
import { useRef, useState } from "react";
import type { DateRange } from "react-day-picker";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

export type DateRangePreset = "today" | "last_7_days" | "last_30_days" | "custom";

interface DateRangeValue {
  from: Date;
  to: Date;
  preset: DateRangePreset;
}

interface DateRangeFilterProps {
  value: DateRangeValue;
  onChange: (value: DateRangeValue) => void;
}

const PRESET_LABELS: Record<DateRangePreset, string> = {
  today: "Today",
  last_7_days: "Last 7 days",
  last_30_days: "Last 30 days",
  custom: "Custom Range",
};

function getPresetRange(preset: Exclude<DateRangePreset, "custom">): {
  from: Date;
  to: Date;
} {
  const to = new Date();
  to.setHours(23, 59, 59, 999);
  const from = new Date();
  from.setHours(0, 0, 0, 0);

  switch (preset) {
    case "today":
      break;
    case "last_7_days":
      from.setDate(from.getDate() - 6);
      break;
    case "last_30_days":
      from.setDate(from.getDate() - 29);
      break;
  }

  return { from, to };
}

export function getDefaultDateRange(): DateRangeValue {
  return {
    ...getPresetRange("last_7_days"),
    preset: "last_7_days",
  };
}

function formatDateShort(date: Date): string {
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

export function DateRangeFilter({ value, onChange }: DateRangeFilterProps) {
  const [open, setOpen] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);
  const [customRange, setCustomRange] = useState<DateRange | undefined>(
    value.preset === "custom" ? { from: value.from, to: value.to } : undefined,
  );
  const pendingStart = useRef<Date | null>(null);

  const handlePresetSelect = (preset: Exclude<DateRangePreset, "custom">) => {
    const range = getPresetRange(preset);
    onChange({ ...range, preset });
    setShowCalendar(false);
    pendingStart.current = null;
    setOpen(false);
  };

  const handleCustomRangeChange = (_range: DateRange | undefined, triggerDate: Date) => {
    if (!pendingStart.current) {
      // First click - store start date, show it highlighted on calendar
      pendingStart.current = triggerDate;
      setCustomRange({ from: triggerDate, to: undefined });
    } else {
      // Second click - compute range from the two clicked dates and apply
      const start = pendingStart.current;
      const end = triggerDate;
      const from = new Date(start < end ? start : end);
      const to = new Date(start < end ? end : start);
      from.setHours(0, 0, 0, 0);
      to.setHours(23, 59, 59, 999);
      setCustomRange({ from, to });
      onChange({ from, to, preset: "custom" });
      pendingStart.current = null;
      setOpen(false);
    }
  };

  const displayLabel =
    value.preset === "custom"
      ? `${formatDateShort(value.from)} - ${formatDateShort(value.to)}`
      : PRESET_LABELS[value.preset];

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          data-testid="date-range-filter-trigger"
          className={cn(
            "h-8 gap-1.5 rounded-lg border-gray-300 dark:border-white/15 bg-white/50 dark:bg-white/5",
            "hover:bg-white/80 dark:hover:bg-white/10 text-sm font-normal",
            "shadow-none transition-colors",
          )}
        >
          <CalendarIcon className="size-3.5 text-muted-foreground" />
          <span className="text-foreground">{displayLabel}</span>
          <ChevronDownIcon className="size-3.5 text-muted-foreground" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-auto p-0" data-testid="date-range-filter-content">
        <div className="flex flex-col sm:flex-row">
          <div className="border-b sm:border-b-0 sm:border-r border-border p-2 space-y-0.5">
            {(Object.entries(PRESET_LABELS) as [DateRangePreset, string][])
              .filter(([key]) => key !== "custom")
              .map(([key, label]) => (
                <button
                  key={key}
                  data-testid={`date-range-preset-${key}`}
                  onClick={() => handlePresetSelect(key as Exclude<DateRangePreset, "custom">)}
                  className={cn(
                    "w-full text-left px-3 py-1.5 rounded-md text-sm transition-colors whitespace-nowrap cursor-pointer",
                    value.preset === key ? "bg-primary text-white" : "hover:bg-accent text-foreground",
                  )}
                >
                  {label}
                </button>
              ))}
            <div className="h-px bg-border my-1.5!" />
            <button
              data-testid="date-range-preset-custom"
              onClick={() => {
                setCustomRange({ from: value.from, to: value.to });
                pendingStart.current = null;
                setShowCalendar(true);
              }}
              className={cn(
                "w-full text-left px-3 py-1.5 rounded-md text-sm transition-colors whitespace-nowrap cursor-pointer",
                value.preset === "custom" ? "bg-primary text-white" : "hover:bg-accent text-foreground",
              )}
            >
              Custom Range
            </button>
          </div>
          {showCalendar && (
            <div className="p-2">
              <Calendar
                mode="range"
                selected={customRange}
                onSelect={handleCustomRangeChange}
                numberOfMonths={1}
                disabled={{ after: new Date() }}
                defaultMonth={customRange?.from ?? value.from}
              />
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
