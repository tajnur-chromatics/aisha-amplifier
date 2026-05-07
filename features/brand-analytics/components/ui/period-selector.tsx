"use client";

import { motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { AnalyticsPeriod } from "@/features/brand-analytics/types/brand-analytics.types";
import { cn } from "@/lib/utils";

const PERIODS: { value: AnalyticsPeriod; label: string }[] = [
  { value: "7d", label: "7D" },
  { value: "30d", label: "30D" },
  { value: "90d", label: "90D" },
  { value: "12m", label: "12M" },
  { value: "all", label: "All" },
];

interface PeriodSelectorProps {
  value: AnalyticsPeriod;
  onChange: (period: AnalyticsPeriod) => void;
}

export function PeriodSelector({ value, onChange }: PeriodSelectorProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const [indicator, setIndicator] = useState({ left: 0, width: 0 });

  const updateIndicator = useCallback(() => {
    const el = tabRefs.current.get(value);
    const container = containerRef.current;
    if (!el || !container) return;
    const containerRect = container.getBoundingClientRect();
    const tabRect = el.getBoundingClientRect();
    setIndicator({
      left: tabRect.left - containerRect.left,
      width: tabRect.width,
    });
  }, [value]);

  useEffect(() => {
    updateIndicator();
  }, [updateIndicator]);

  return (
    <div
      ref={containerRef}
      className="relative flex items-center gap-0.5 rounded-lg bg-muted/50 dark:bg-white/5 p-1 border border-border/50"
      data-testid="period-selector"
    >
      <motion.span
        className="absolute top-1 bottom-1 rounded-md bg-background dark:bg-white/10 shadow-sm"
        initial={false}
        animate={{ left: indicator.left, width: indicator.width }}
        transition={{ type: "spring", stiffness: 500, damping: 35, mass: 0.8 }}
      />
      {PERIODS.map((period) => {
        const isActive = value === period.value;
        return (
          <button
            key={period.value}
            ref={(el) => {
              if (el) tabRefs.current.set(period.value, el);
            }}
            type="button"
            onClick={() => onChange(period.value)}
            className={cn(
              "relative z-10 px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer",
              isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground/70",
            )}
            data-testid={`period-${period.value}`}
          >
            {period.label}
          </button>
        );
      })}
    </div>
  );
}
