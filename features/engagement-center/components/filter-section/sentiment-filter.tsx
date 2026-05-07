"use client";

import { cn } from "@/lib/utils";
import { APISentimentParam } from "@/features/engagement-center/types/aisha-comment-types";
import { SENTIMENTS } from "../../utils/constants";

interface SentimentFilterProps {
  selectedSentiment: APISentimentParam | null;
  onSelect: (sentiment: APISentimentParam) => void;
}

export function SentimentFilter({
  selectedSentiment,
  onSelect,
}: SentimentFilterProps) {
  return (
    <div className="space-y-2">
      <h3 className="text-sm text-[#677087] dark:text-white font-medium leading-none tracking-[-0.011em]">
        Sentiment
      </h3>
      <div className="grid grid-cols-2 gap-2">
        {SENTIMENTS.map(({ value, label, emoji }) => {
          const isSelected = selectedSentiment === value;

          return (
            <button
              key={value}
              onClick={() => onSelect(value)}
              className={cn(
                "flex items-center gap-1.5 p-2 rounded-lg border border-gray-200 dark:border-gray-500 transition-all cursor-pointer text-[#4E566D] dark:text-gray-200",
                "bg-white/20 dark:bg-white/8",
                isSelected &&
                  "border-primary dark:border-primary bg-primary/10 dark:bg-primary/20 font-medium",
              )}
            >
              <span className="text-[13px] leading-3">{emoji}</span>
              <span className="text-xs text-left leading-3">{label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
