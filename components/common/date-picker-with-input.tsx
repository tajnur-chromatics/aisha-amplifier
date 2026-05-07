"use client";

import { CalendarDate, DateValue } from "@internationalized/date";
import { CalendarIcon } from "lucide-react";
import { useState } from "react";
import { Button, DatePicker, Dialog, Group, Popover } from "react-aria-components";

import { Calendar } from "@/components/ui/calendar";
import { DateInput } from "@/components/ui/datefield-rac";
import { cn } from "@/lib/utils";

interface DatePickerWithInputProps {
  value?: Date;
  onChange?: (date?: Date) => void;
  placeholder?: string;
  className?: string;
  isDisabled?: boolean;
  "aria-invalid"?: boolean | "true" | "false";
}

export function DatePickerWithInput({
  value,
  onChange,
  className,
  isDisabled,
  "aria-invalid": ariaInvalid,
}: DatePickerWithInputProps) {
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);

  // Convert JavaScript Date to DateValue
  const dateValue: DateValue | null = value
    ? new CalendarDate(value.getFullYear(), value.getMonth() + 1, value.getDate())
    : null;

  // Handle change from DateInput (DateValue -> Date)
  const handleDateValueChange = (newValue: DateValue | null) => {
    if (newValue) {
      const jsDate = new Date(newValue.year, newValue.month - 1, newValue.day);
      onChange?.(jsDate);
    } else {
      onChange?.(undefined);
    }
  };

  // Handle change from shadcn Calendar (Date -> Date)
  const handleCalendarSelect = (selectedDate: Date | undefined) => {
    onChange?.(selectedDate);
    if (selectedDate) {
      setIsPopoverOpen(false);
    }
  };

  // Set reasonable limits for birth date (18+ years old, max 120 years ago)
  const today = new Date();
  const maxDate = new CalendarDate(today.getFullYear(), today.getMonth() + 1, today.getDate());
  const minDate = new CalendarDate(today.getFullYear() - 120, 1, 1);

  // Convert to JS Date for shadcn Calendar constraints
  const fromDate = new Date(today.getFullYear() - 120, 0, 1);
  const toDate = today;

  return (
    <DatePicker
      className={className}
      value={dateValue}
      onChange={handleDateValueChange}
      isDisabled={isDisabled}
      maxValue={maxDate}
      minValue={minDate}
      isOpen={isPopoverOpen}
      onOpenChange={setIsPopoverOpen}
    >
      <div className="flex">
        <Group className="w-full">
          <DateInput
            className={cn(
              "pe-9 bg-white/20 dark:bg-white/5 cursor-pointer",
              ariaInvalid && "border-destructive ring-destructive/20 dark:ring-destructive/40",
            )}
          />
        </Group>
        <Button className="cursor-pointer text-muted-foreground/80 hover:text-foreground data-focus-visible:border-ring data-focus-visible:ring-ring/50 z-10 -ms-9 -me-px flex w-9 items-center justify-center rounded-e-md transition-[color,box-shadow] outline-none data-focus-visible:ring-[3px]">
          <CalendarIcon size={16} />
        </Button>
      </div>
      <Popover
        className="bg-background text-popover-foreground data-entering:animate-in data-exiting:animate-out data-[entering]:fade-in-0 data-[exiting]:fade-out-0 data-[entering]:zoom-in-95 data-[exiting]:zoom-out-95 data-[placement=bottom]:slide-in-from-top-2 data-[placement=left]:slide-in-from-right-2 data-[placement=right]:slide-in-from-left-2 data-[placement=top]:slide-in-from-bottom-2 z-50 rounded-lg border shadow-lg outline-hidden"
        offset={4}
      >
        <Dialog className="max-h-[inherit] overflow-auto p-2">
          <Calendar
            mode="single"
            selected={value}
            onSelect={handleCalendarSelect}
            captionLayout="dropdown"
            fromDate={fromDate}
            toDate={toDate}
          />
        </Dialog>
      </Popover>
    </DatePicker>
  );
}
