"use client";

import { Info, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

interface MetricCardProps {
  icon?: LucideIcon;
  label: string;
  value: ReactNode;
  breakdown?: ReactNode;
  infoTooltip: string;
  accent?: "default" | "emerald" | "purple" | "blue" | "amber";
  className?: string;
}

const accentClasses: Record<NonNullable<MetricCardProps["accent"]>, { icon: string; ring: string }> = {
  default: { icon: "text-foreground bg-muted", ring: "" },
  emerald: { icon: "text-emerald-600 bg-emerald-500/10 dark:text-emerald-400", ring: "" },
  purple: { icon: "text-purple-600 bg-purple-500/10 dark:text-purple-400", ring: "" },
  blue: { icon: "text-blue-600 bg-blue-500/10 dark:text-blue-400", ring: "" },
  amber: { icon: "text-amber-600 bg-amber-500/10 dark:text-amber-400", ring: "" },
};

export const MetricCard = ({
  icon: Icon,
  label,
  value,
  breakdown,
  infoTooltip,
  accent = "default",
  className,
}: MetricCardProps) => {
  const ac = accentClasses[accent];

  return (
    <div className={cn("rounded-xl border bg-card p-4", className)}>
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex items-center gap-2 min-w-0">
          {Icon && (
            <div className={cn("h-7 w-7 rounded-lg grid place-items-center shrink-0", ac.icon)}>
              <Icon className="h-4 w-4" />
            </div>
          )}
          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide truncate">{label}</span>
        </div>
        <TooltipProvider delayDuration={200}>
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                className="text-muted-foreground/50 hover:text-foreground transition-colors shrink-0"
                aria-label={`About ${label}`}
              >
                <Info className="h-3.5 w-3.5" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="top" className="max-w-xs text-xs">
              {infoTooltip}
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
      <div className="text-2xl font-semibold tabular-nums text-foreground leading-tight">{value}</div>
      {breakdown && <div className="text-xs text-muted-foreground mt-1">{breakdown}</div>}
    </div>
  );
};
