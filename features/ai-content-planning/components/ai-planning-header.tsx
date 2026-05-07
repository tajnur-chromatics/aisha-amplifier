"use client";

import { cn } from "@/lib/utils";

interface AIPlanningHeaderProps {
  brandName: string;
  platformCount: number;
  isAutomationActive: boolean;
}

export function AIPlanningHeader({ brandName, platformCount, isAutomationActive }: AIPlanningHeaderProps) {
  return (
    <div className="flex items-center justify-between" data-testid="ai-planning-header">
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-foreground">AI Planning</h1>
        <p className="text-sm text-muted-foreground mt-1">
          AISHA is running {brandName} across {platformCount} {platformCount === 1 ? "platform" : "platforms"}
        </p>
      </div>

      <div
        className={cn(
          "flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-semibold border",
          isAutomationActive
            ? "bg-emerald-50 dark:bg-emerald-500/8 border-emerald-200 dark:border-emerald-500/15 text-emerald-700 dark:text-emerald-400"
            : "bg-amber-50 dark:bg-amber-500/8 border-amber-200 dark:border-amber-500/15 text-amber-700 dark:text-amber-400",
        )}
        data-testid="automation-status-badge"
      >
        <span
          className={cn(
            "size-2 rounded-full",
            isAutomationActive && "animate-pulse",
            isAutomationActive ? "bg-emerald-500 shadow-[0_0_12px_theme(colors.emerald.400)]" : "bg-amber-500",
          )}
        />
        {isAutomationActive ? "Automation Active" : "Automation Paused"}
      </div>
    </div>
  );
}
