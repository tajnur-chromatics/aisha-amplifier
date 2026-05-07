"use client";

import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

interface PostTypeCounterRowProps {
  label: string;
  value: number;
  max: number;
  isVideo?: boolean;
  onIncrement: () => void;
  onDecrement: () => void;
  disabled?: boolean;
}

export function PostTypeCounterRow({
  label,
  value,
  max,
  isVideo = false,
  onIncrement,
  onDecrement,
  disabled = false,
}: PostTypeCounterRowProps) {
  const canIncrement = value < max;
  const canDecrement = value > 0;

  return (
    <div
      className="flex items-center justify-between rounded-lg border border-border bg-white/20 dark:bg-white/5 px-4 py-2.5"
      data-testid={`post-type-row-${label.toLowerCase()}`}
    >
      <span className="text-sm font-medium">{label}</span>
      <div className="flex items-center gap-1">
        <Tooltip>
          <TooltipTrigger asChild>
            <span tabIndex={!canDecrement ? 0 : undefined}>
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="size-8 rounded-full"
                onClick={onDecrement}
                disabled={disabled || !canDecrement}
                aria-label={`Decrease ${label} count`}
                data-testid={`post-type-decrement-${label.toLowerCase()}`}
              >
                <Minus className="size-3.5" />
              </Button>
            </span>
          </TooltipTrigger>
          {!canDecrement && <TooltipContent side="bottom">No {label.toLowerCase()} posts to remove</TooltipContent>}
        </Tooltip>
        <span
          className={cn("w-8 text-center text-sm font-semibold tabular-nums", value > max && "text-destructive")}
          data-testid={`post-type-count-${label.toLowerCase()}`}
        >
          {value}
        </span>
        <Tooltip>
          <TooltipTrigger asChild>
            <span tabIndex={!canIncrement ? 0 : undefined}>
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="size-8 rounded-full"
                onClick={onIncrement}
                disabled={disabled || !canIncrement}
                aria-label={`Increase ${label} count`}
                data-testid={`post-type-increment-${label.toLowerCase()}`}
              >
                <Plus className="size-3.5" />
              </Button>
            </span>
          </TooltipTrigger>
          {!canIncrement && (
            <TooltipContent side="bottom">
              {isVideo ? `Only ${max} video post${max === 1 ? "" : "s"} allowed` : `Daily post limit of ${max} reached`}
            </TooltipContent>
          )}
        </Tooltip>
      </div>
    </div>
  );
}
