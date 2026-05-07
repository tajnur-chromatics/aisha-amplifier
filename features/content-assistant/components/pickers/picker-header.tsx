"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface PickerHeaderProps {
  icon: ReactNode;
  title: string;
  meta?: string;
  /**
   * Kept on the contract so callers can still grey-out / disable the card,
   * but the header no longer renders a "Replaced" pill — the same flag is set
   * on user submission and on mid-turn replacement, and labeling either case
   * "Replaced" was misleading. The dimmed visual styling on the wrapper
   * already communicates that the card is no longer interactive.
   */
  isStale?: boolean;
}

export function PickerHeader({ icon, title, meta }: PickerHeaderProps) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-1.5 text-[13px] font-semibold text-foreground/90">
        {icon}
        <span>{title}</span>
      </div>
      {meta && <span className={cn("text-[11px] text-muted-foreground tabular-nums")}>{meta}</span>}
    </div>
  );
}
