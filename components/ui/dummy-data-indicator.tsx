import * as React from "react";
import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface DummyDataIndicatorProps {
  className?: string;
  tooltipText?: string;
}

/**
 * A small red dot indicator to show that data is dummy/placeholder
 * Use this when backend data is not yet available
 */
function DummyDataIndicator({
  className,
  tooltipText = "Dummy data - Backend API pending",
}: DummyDataIndicatorProps) {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <span
            className={cn(
              "inline-flex h-2 w-2 rounded-full bg-red-500 animate-pulse cursor-help",
              className
            )}
          />
        </TooltipTrigger>
        <TooltipContent>
          <p className="text-xs">{tooltipText}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

interface DummyDataWrapperProps {
  children: React.ReactNode;
  isDummy?: boolean;
  className?: string;
  indicatorPosition?: "top-right" | "top-left" | "title";
}

/**
 * Wrapper component that adds a red border and indicator to dummy data sections
 */
function DummyDataWrapper({
  children,
  isDummy = true,
  className,
  indicatorPosition = "top-right",
}: DummyDataWrapperProps) {
  if (!isDummy) {
    return <>{children}</>;
  }

  return (
    <div
      className={cn(
        "relative rounded-lg border-2 border-red-500/30 dark:border-red-500/40 p-2",
        className
      )}
    >
      {indicatorPosition === "top-right" && (
        <div className="absolute -top-1 -right-1 z-10">
          <DummyDataIndicator />
        </div>
      )}
      {indicatorPosition === "top-left" && (
        <div className="absolute -top-1 -left-1 z-10">
          <DummyDataIndicator />
        </div>
      )}
      {children}
    </div>
  );
}

/**
 * Badge-style indicator for inline dummy data
 */
function DummyDataBadge({ className }: { className?: string }) {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full bg-red-500/10 px-2 py-0.5 text-[10px] font-medium text-red-600 dark:text-red-400 cursor-help",
              className
            )}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-red-500 animate-pulse" />
            Demo
          </span>
        </TooltipTrigger>
        <TooltipContent>
          <p className="text-xs">Dummy data - Backend API pending</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

export { DummyDataIndicator, DummyDataWrapper, DummyDataBadge };
