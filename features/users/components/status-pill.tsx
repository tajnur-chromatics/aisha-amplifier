"use client";

import type { LucideIcon } from "lucide-react";
import { forwardRef, type ReactNode } from "react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { type StatusTone, toneBadgeClasses, toneDotClasses } from "@/lib/status-tone";
import { cn } from "@/lib/utils";

interface StatusPillProps {
  tone?: StatusTone;
  icon?: LucideIcon;
  label: string;
  value?: ReactNode;
  tooltip?: ReactNode;
  onClick?: () => void;
  showDot?: boolean;
  className?: string;
  "data-testid"?: string;
}

export const StatusPill = forwardRef<HTMLButtonElement, StatusPillProps>(
  ({ tone = "neutral", icon: Icon, label, value, tooltip, onClick, showDot = true, className, ...rest }, ref) => {
    const interactive = !!onClick;

    const body = (
      <>
        {showDot && !Icon && <span className={cn("h-1.5 w-1.5 rounded-full", toneDotClasses[tone])} />}
        {Icon && <Icon className="h-3.5 w-3.5" />}
        <span className="font-medium">{label}</span>
        {value !== undefined && value !== null && (
          <>
            <span className="text-muted-foreground/60">·</span>
            <span className="tabular-nums">{value}</span>
          </>
        )}
      </>
    );

    const inner = (
      <button
        ref={ref}
        type="button"
        onClick={onClick}
        disabled={!interactive}
        data-testid={rest["data-testid"]}
        className={cn(
          "inline-flex items-center gap-1.5 h-7 rounded-full px-3 text-xs whitespace-nowrap",
          toneBadgeClasses[tone],
          interactive && "cursor-pointer hover:brightness-95 active:brightness-90 transition-[filter]",
          !interactive && "cursor-default",
          className,
        )}
      >
        {body}
      </button>
    );

    if (!tooltip) return inner;

    return (
      <TooltipProvider delayDuration={200}>
        <Tooltip>
          <TooltipTrigger asChild>{inner}</TooltipTrigger>
          <TooltipContent side="bottom" className="max-w-xs text-xs">
            {tooltip}
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  },
);
StatusPill.displayName = "StatusPill";
