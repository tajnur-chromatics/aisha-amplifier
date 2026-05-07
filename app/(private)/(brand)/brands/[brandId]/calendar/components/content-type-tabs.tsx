"use client";

import { cn } from "@/lib/utils";
import type { ContentTypeFilter } from "../types";
import { CONTENT_TYPES } from "../types";

interface ContentTypeTabsProps {
  activeType: ContentTypeFilter;
  onTypeChange: (type: ContentTypeFilter) => void;
  counts?: Partial<Record<ContentTypeFilter, number>>;
}

export function ContentTypeTabs({
  activeType,
  onTypeChange,
  counts,
}: ContentTypeTabsProps) {
  return (
    <div className="flex items-center bg-zinc-200 dark:bg-muted rounded-xl h-10 p-0.5 overflow-x-auto scrollbar-hide">
      {CONTENT_TYPES.map((type) => {
        const isActive = activeType === type.id;
        const count = counts?.[type.id];

        return (
          <button
            key={type.id}
            onClick={() => onTypeChange(type.id)}
            className={cn(
              "h-full flex items-center justify-center gap-1.5 px-3 md:px-5 text-xs sm:text-sm rounded-xl transition-all whitespace-nowrap",
              isActive
                ? "bg-background dark:bg-accent font-semibold shadow-sm"
                : "text-muted-foreground hover:text-foreground font-medium"
            )}
          >
            <span className={cn(isActive && "text-info")}>
              {type.label}
            </span>
            {isActive && count !== undefined && count > 0 && (
              <span className="text-sm font-semibold text-primary">{count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
