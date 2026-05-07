import { useState, useRef, useCallback, useEffect } from "react";
import type { Period } from "@/components/ui/time-picker/time-picker-utils";

interface UseTimePicker12hOptions {
  manualTime: string;
  onManualTimeChange: (time: string) => void;
}

export function useTimePicker12h({
  manualTime,
  onManualTimeChange,
}: UseTimePicker12hOptions) {
  const [timeDate, setTimeDate] = useState<Date | undefined>();
  const [period, setPeriod] = useState<Period>("AM");
  const hourRef = useRef<HTMLInputElement>(null);
  const minuteRef = useRef<HTMLInputElement>(null);

  // Sync local timeDate/period from manualTime string (HH:mm 24h format)
  useEffect(() => {
    if (manualTime) {
      const [hours, minutes] = manualTime.split(":").map(Number);
      if (isNaN(hours) || isNaN(minutes) || hours > 23 || minutes > 59) return;
      const d = new Date(0);
      d.setHours(hours, minutes, 0, 0);
      setTimeDate(d);
      setPeriod(hours >= 12 ? "PM" : "AM");
    } else {
      setTimeDate(undefined);
      setPeriod("AM");
    }
  }, [manualTime]);

  // Convert timeDate + period to 24h "HH:mm" string and call parent handler
  const handleTimeChange = useCallback(
    (newDate: Date | undefined) => {
      setTimeDate(newDate);
      if (!newDate) return;
      const h = newDate.getHours().toString().padStart(2, "0");
      const m = newDate.getMinutes().toString().padStart(2, "0");
      const formatted = `${h}:${m}`;
      if (formatted !== manualTime) {
        onManualTimeChange(formatted);
      }
    },
    [manualTime, onManualTimeChange],
  );

  const handlePeriodChange = useCallback(
    (newPeriod: Period) => {
      setPeriod(newPeriod);
      if (!timeDate) return;
      const current12 = timeDate.getHours() % 12 || 12;
      const newHours =
        newPeriod === "PM"
          ? current12 === 12
            ? 12
            : current12 + 12
          : current12 === 12
            ? 0
            : current12;
      const updated = new Date(timeDate);
      updated.setHours(newHours);
      setTimeDate(updated);
      const h = updated.getHours().toString().padStart(2, "0");
      const m = updated.getMinutes().toString().padStart(2, "0");
      const formatted = `${h}:${m}`;
      if (formatted !== manualTime) {
        onManualTimeChange(formatted);
      }
    },
    [timeDate, manualTime, onManualTimeChange],
  );

  return {
    timeDate,
    period,
    hourRef,
    minuteRef,
    handleTimeChange,
    handlePeriodChange,
  };
}
