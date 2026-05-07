"use client";

import * as React from "react";
import { ChevronDownIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

export interface DateTimePickerProps {
  value?: Date;
  onChange: (date: Date | undefined) => void;
  minDate?: Date;
  disabled?: boolean;
  dateLabel?: string;
  timeLabel?: string;
}

/**
 * Date and Time picker component
 * Combines shadcn Calendar with HTML time input
 * Validates that selected date-time is in the future
 */
export function DateTimePicker({
  value,
  onChange,
  minDate = new Date(),
  disabled = false,
  dateLabel = "Date",
  timeLabel = "Time",
}: DateTimePickerProps) {
  const [open, setOpen] = React.useState(false);
  const [selectedDate, setSelectedDate] = React.useState<Date | undefined>(
    value
  );
  const [timeValue, setTimeValue] = React.useState<string>(() => {
    if (value) {
      const hours = value.getHours().toString().padStart(2, "0");
      const minutes = value.getMinutes().toString().padStart(2, "0");
      return `${hours}:${minutes}`;
    }
    // Default to current time + 1 hour
    const now = new Date();
    now.setHours(now.getHours() + 1);
    const hours = now.getHours().toString().padStart(2, "0");
    const minutes = now.getMinutes().toString().padStart(2, "0");
    return `${hours}:${minutes}`;
  });

  // Update parent when date or time changes
  React.useEffect(() => {
    if (selectedDate && timeValue) {
      const [hours, minutes] = timeValue.split(":");
      const newDate = new Date(selectedDate);
      newDate.setHours(parseInt(hours, 10));
      newDate.setMinutes(parseInt(minutes, 10));
      newDate.setSeconds(0);
      newDate.setMilliseconds(0);

      // Only update if the new date is different from current value
      if (!value || newDate.getTime() !== value.getTime()) {
        onChange(newDate);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDate, timeValue]);

  const handleDateSelect = (date: Date | undefined) => {
    setSelectedDate(date);
    setOpen(false);
  };

  const handleTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTimeValue(e.target.value);
  };

  // Get minDate at start of day for calendar date comparison
  const minDateStartOfDay = React.useMemo(() => {
    const date = new Date(minDate);
    date.setHours(0, 0, 0, 0);
    return date;
  }, [minDate]);

  // Calculate minimum time when selected date is the same as minDate (today)
  const getMinTime = (): string | undefined => {
    if (!selectedDate) return undefined;

    const minDateOnly = new Date(minDate);
    minDateOnly.setHours(0, 0, 0, 0);

    const selectedDateOnly = new Date(selectedDate);
    selectedDateOnly.setHours(0, 0, 0, 0);

    // If selected date is today (same as minDate), restrict to current time
    if (selectedDateOnly.getTime() === minDateOnly.getTime()) {
      const hours = minDate.getHours().toString().padStart(2, "0");
      const minutes = minDate.getMinutes().toString().padStart(2, "0");
      return `${hours}:${minutes}`;
    }

    return undefined;
  };

  const minTime = getMinTime();

  // Auto-correct time if it becomes invalid (e.g., when switching to today's date)
  React.useEffect(() => {
    if (minTime && timeValue < minTime) {
      // Set to current time + 1 minute buffer
      const now = new Date();
      now.setMinutes(now.getMinutes() + 1);
      const hours = now.getHours().toString().padStart(2, "0");
      const minutes = now.getMinutes().toString().padStart(2, "0");
      setTimeValue(`${hours}:${minutes}`);
    }
  }, [minTime, timeValue]);

  return (
    <div className="flex gap-4">
      <div className="flex flex-col gap-3 flex-1">
        <Label htmlFor="date-picker" className="px-1">
          {dateLabel}
        </Label>
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              id="date-picker"
              className="w-full justify-between font-normal"
              disabled={disabled}
            >
              {selectedDate ? selectedDate.toLocaleDateString() : "Select date"}
              <ChevronDownIcon className="w-4 h-4" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto overflow-hidden p-0" align="start">
            <Calendar
              mode="single"
              selected={selectedDate}
              captionLayout="dropdown"
              onSelect={handleDateSelect}
              disabled={(date) => date < minDateStartOfDay}
              fromDate={minDateStartOfDay}
            />
          </PopoverContent>
        </Popover>
      </div>
      <div className="flex flex-col gap-3 flex-1">
        <Label htmlFor="time-picker" className="px-1">
          {timeLabel}
        </Label>
        <Input
          type="time"
          id="time-picker"
          value={timeValue}
          onChange={handleTimeChange}
          disabled={disabled}
          min={minTime}
          className="bg-background appearance-none [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none"
        />
      </div>
    </div>
  );
}
