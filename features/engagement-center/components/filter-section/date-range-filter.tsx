"use client";

import { format, parse } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { DateFilterOption } from "@/features/engagement-center/types/aisha-comment-types";
import { getTodayFormatted } from "@/features/engagement-center/utils/date-utils";
import { DATE_RANGES } from "../../utils/constants";
import { cn } from "@/lib/utils";

interface DateRangeFilterProps {
  dateRange: DateFilterOption;
  customStartDate?: string | null;
  customEndDate?: string | null;
  onDateRangeChange: (value: DateFilterOption) => void;
  onCustomStartDateChange: (date: string) => void;
  onCustomEndDateChange: (date: string) => void;
}

/** Convert "YYYY-MM-DD" string to Date, or undefined if falsy */
function parseDate(dateStr?: string | null): Date | undefined {
  if (!dateStr) return undefined;
  return parse(dateStr, "yyyy-MM-dd", new Date());
}

/** Convert Date to "YYYY-MM-DD" string */
function formatDate(date: Date): string {
  return format(date, "yyyy-MM-dd");
}

export function DateRangeFilter({
  dateRange,
  customStartDate,
  customEndDate,
  onDateRangeChange,
  onCustomStartDateChange,
  onCustomEndDateChange,
}: DateRangeFilterProps) {
  const today = parseDate(getTodayFormatted())!;
  const startDate = parseDate(customStartDate);
  const endDate = parseDate(customEndDate) || today;

  return (
    <div className="space-y-2">
      <h3 className="text-sm text-[#677087] dark:text-white font-medium leading-none tracking-[-0.011em]">
        Date Range
      </h3>
      <Select
        value={dateRange}
        onValueChange={(value) => onDateRangeChange(value as DateFilterOption)}
      >
        <SelectTrigger className="w-full text-xs leading-5 py-2 px-2.5 rounded-lg bg-white/35 dark:bg-white/8 border border-gray-200 dark:border-gray-500">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {DATE_RANGES.map(({ value, label }) => (
            <SelectItem key={value} value={value}>
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Custom Date Range Pickers */}
      {dateRange === "custom" && (
        <div className="space-y-3 pt-2">
          <div className="space-y-1.5">
            <label className="text-xs text-muted-foreground">Start Date</label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-full justify-start text-left text-sm py-2 px-2.5 rounded-lg bg-white/35 dark:bg-white/8 border-none shadow-[0px_0.67px_1.33px_0px_rgba(0,0,0,0.1)] font-normal",
                    !startDate && "text-muted-foreground",
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {startDate ? format(startDate, "MMM d, yyyy") : "Pick a date"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={startDate}
                  onSelect={(date) =>
                    date && onCustomStartDateChange(formatDate(date))
                  }
                  disabled={(date) => date > endDate || date > today}
                  autoFocus
                />
              </PopoverContent>
            </Popover>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs text-muted-foreground">End Date</label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-full justify-start text-left text-sm py-2 px-2.5 rounded-lg bg-white/35 dark:bg-white/8 border-none shadow-[0px_0.67px_1.33px_0px_rgba(0,0,0,0.1)] font-normal",
                    !endDate && "text-muted-foreground",
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {endDate ? format(endDate, "MMM d, yyyy") : "Pick a date"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={endDate}
                  onSelect={(date) =>
                    date && onCustomEndDateChange(formatDate(date))
                  }
                  disabled={(date) =>
                    (startDate ? date < startDate : false) || date > today
                  }
                  autoFocus
                />
              </PopoverContent>
            </Popover>
          </div>
        </div>
      )}
    </div>
  );
}