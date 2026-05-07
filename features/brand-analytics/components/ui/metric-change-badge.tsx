"use client";

import { ArrowDown, ArrowUp, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

interface MetricChangeBadgeProps {
  value: number;
  className?: string;
}

export function MetricChangeBadge({ value, className }: MetricChangeBadgeProps) {
  const isPositive = value > 0;
  const isNeutral = value === 0;

  const Icon = isNeutral ? Minus : isPositive ? ArrowUp : ArrowDown;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 text-xs font-medium tabular-nums",
        isNeutral && "text-muted-foreground",
        isPositive && "text-emerald-500",
        !isNeutral && !isPositive && "text-red-500",
        className,
      )}
      data-testid="metric-change-badge"
    >
      <Icon className="h-3 w-3" />
      {isPositive && "+"}
      {value.toFixed(1)}%
    </span>
  );
}
