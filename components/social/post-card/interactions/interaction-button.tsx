"use client";

import { Button } from "@/components/ui/button";
import { InteractionButtonProps } from "../types";
import { cn } from "@/lib/utils";

export function InteractionButton({
  icon: Icon,
  label,
  disabled = false,
  onClick,
  className,
}: InteractionButtonProps) {
  return (
    <Button
      variant="ghost"
      size="sm"
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "h-[1.75rem] px-[0.875rem] gap-[0.375rem] rounded-full",
        "bg-white/30 dark:bg-white/20",
        "text-sm font-normal text-muted-foreground",
        "hover:text-foreground hover:bg-white/40 dark:hover:bg-white/30",
        "transition-all",
        "disabled:opacity-50",
        className
      )}
    >
      <Icon className="h-4 w-4" />
      {label}
    </Button>
  );
}
