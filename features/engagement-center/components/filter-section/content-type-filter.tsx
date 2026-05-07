"use client";

import { cn } from "@/lib/utils";
import { CONTENT_TYPES } from "../../utils/constants";

interface ContentTypeFilterProps {
  selectedContentType: number | null;
  onChange: (contentType: number | null) => void;
}

export function ContentTypeFilter({
  selectedContentType,
  onChange,
}: ContentTypeFilterProps) {
  return (
    <div className="space-y-2">
      <h3 className="text-sm text-[#677087] dark:text-white font-medium leading-none tracking-[-0.011em]">
        Content Type
      </h3>
      <div className="flex flex-wrap gap-2">
        {CONTENT_TYPES.filter((t) => t.value !== 3).map(({ value, label }) => {
          // Filter out video if not present in original
          const isSelected = selectedContentType === value;

          return (
            <button
              key={value === null ? "all" : value}
              onClick={() => onChange(value)}
              className={cn(
                "py-2 px-3 rounded-2xl border border-gray-200 dark:border-gray-500 transition-all cursor-pointer text-[#4E566D] dark:text-gray-200 text-xs bg-white/20 dark:bg-white/8",
                isSelected &&
                  "border-primary dark:border-primary bg-primary/10 dark:bg-primary/20 font-medium",
              )}
            >
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
