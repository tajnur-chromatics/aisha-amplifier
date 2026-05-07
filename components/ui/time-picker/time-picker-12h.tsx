"use client";

import { motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { TimePickerInput } from "./time-picker-input";
import type { Period } from "./time-picker-utils";

interface TimePicker12hProps {
  /** Controlled value in 24h "HH:mm" format (e.g. "14:30") */
  value: string;
  /** Called with a 24h "HH:mm" string when the user changes the time */
  onChange: (time: string) => void;
  className?: string;
}

export function TimePicker12h({ value, onChange, className }: TimePicker12hProps) {
  const [timeDate, setTimeDate] = useState<Date | undefined>();
  const [period, setPeriod] = useState<Period>("AM");
  const hourRef = useRef<HTMLInputElement>(null);
  const minuteRef = useRef<HTMLInputElement>(null);

  // Sync internal state from external value string
  useEffect(() => {
    if (value) {
      const [hours, minutes] = value.split(":").map(Number);
      if (isNaN(hours) || isNaN(minutes) || hours > 23 || minutes > 59) return;
      const d = new Date(0);
      d.setHours(hours, minutes, 0, 0);
      setTimeDate(d);
      setPeriod(hours >= 12 ? "PM" : "AM");
    } else {
      setTimeDate(undefined);
      setPeriod("AM");
    }
  }, [value]);

  const formatAndEmit = useCallback(
    (date: Date) => {
      const h = date.getHours().toString().padStart(2, "0");
      const m = date.getMinutes().toString().padStart(2, "0");
      onChange(`${h}:${m}`);
    },
    [onChange],
  );

  const handleTimeChange = useCallback(
    (newDate: Date | undefined) => {
      setTimeDate(newDate);
      if (!newDate) {
        onChange("");
        return;
      }
      formatAndEmit(newDate);
    },
    [formatAndEmit, onChange],
  );

  const handlePeriodChange = useCallback(
    (newPeriod: Period) => {
      setPeriod(newPeriod);
      if (!timeDate) return;
      const current12 = timeDate.getHours() % 12 || 12;
      const newHours = newPeriod === "PM" ? (current12 === 12 ? 12 : current12 + 12) : current12 === 12 ? 0 : current12;
      const updated = new Date(timeDate);
      updated.setHours(newHours);
      setTimeDate(updated);
      formatAndEmit(updated);
    },
    [timeDate, formatAndEmit],
  );

  return (
    <div className={cn("flex items-center gap-1.5", className)}>
      <TimePickerInput
        ref={hourRef}
        picker="12hours"
        period={period}
        date={timeDate}
        setDate={handleTimeChange}
        onRightFocus={() => minuteRef.current?.focus()}
      />
      <span className="text-sm font-semibold text-muted-foreground">:</span>
      <TimePickerInput
        ref={minuteRef}
        picker="minutes"
        date={timeDate}
        setDate={handleTimeChange}
        onLeftFocus={() => hourRef.current?.focus()}
      />
      <div
        className="relative flex rounded-lg overflow-hidden bg-[rgba(32,38,58,0.05)] dark:bg-muted"
        role="group"
        aria-label="Select AM or PM"
      >
        <motion.div
          className="absolute inset-y-0 w-1/2 bg-primary rounded-lg"
          initial={false}
          animate={{ x: period === "AM" ? "0%" : "100%" }}
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
        />
        <button
          type="button"
          onClick={() => handlePeriodChange("AM")}
          aria-pressed={period === "AM"}
          className={cn(
            "relative z-10 px-2 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
            period === "AM" ? "text-white" : "text-muted-foreground hover:text-foreground",
          )}
        >
          AM
        </button>
        <button
          type="button"
          onClick={() => handlePeriodChange("PM")}
          aria-pressed={period === "PM"}
          className={cn(
            "relative z-10 px-2 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
            period === "PM" ? "text-white" : "text-muted-foreground hover:text-foreground",
          )}
        >
          PM
        </button>
      </div>
    </div>
  );
}
