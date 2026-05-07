"use client";

import { MessageSquareText } from "lucide-react";
import type { TabCountMap } from "@/features/engagement-center/hooks/use-comment-counts";
import { StatusFilter } from "@/features/engagement-center/types/aisha-comment-types";
import { cn } from "@/lib/utils";
import { COMMENT_TABS } from "../../utils/constants";

interface InteractionTypeFilterProps {
  count: number;
  showStatusTabs?: boolean;
  statusFilter?: StatusFilter | null;
  onStatusFilterChange?: (status: StatusFilter | null) => void;
  tabCounts?: TabCountMap | null;
  isCountsLoading?: boolean;
}

export function InteractionTypeFilter({
  count,
  showStatusTabs = false,
  statusFilter = null,
  onStatusFilterChange,
  tabCounts,
  isCountsLoading,
}: InteractionTypeFilterProps) {
  const currentTab = statusFilter ?? "All";

  const handleTabClick = (value: string) => {
    onStatusFilterChange?.(value === "All" ? null : (value as StatusFilter));
  };

  return (
    <div className="space-y-2">
      <h3 className="text-sm text-[#677087] dark:text-white font-medium leading-none tracking-[-0.011em]">
        Interaction Type
      </h3>
      <button
        type="button"
        className="w-full h-10 flex justify-between gap-2 items-center bg-primary/5 dark:bg-primary/10 rounded-lg p-3 cursor-pointer transition-colors"
      >
        <div className="flex gap-2 items-center text-sm text-primary dark:text-white">
          <MessageSquareText size={16} />
          <span>Comments</span>
        </div>
        <div className="w-5.5 h-5.5 -my-0.5 flex items-center text-primary dark:text-white justify-center bg-primary/10 dark:bg-primary/20 rounded-full text-xs font-medium">
          {count}
        </div>
      </button>

      {showStatusTabs && (
        <div className="ml-4 flex flex-col gap-0.5">
          {COMMENT_TABS.map((tab) => {
            const isActive = currentTab === tab.value;
            const tabCount = tabCounts?.[tab.value as keyof TabCountMap];
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => handleTabClick(tab.value)}
                className={cn(
                  "w-full h-9 flex justify-between cursor-pointer items-center px-3 py-1.5 text-sm rounded-lg transition-colors",
                  isActive
                    ? "bg-primary/10 dark:bg-primary/20 text-primary dark:text-white font-medium"
                    : "text-muted-foreground hover:bg-primary/5",
                )}
              >
                <span>{tab.label}</span>
                {tabCount !== undefined && !isCountsLoading && (
                  <span
                    className={cn(
                      "min-w-5 h-5 px-1.5 flex items-center justify-center rounded-full text-xs",
                      isActive
                        ? "bg-primary/10 dark:bg-primary/20 text-primary dark:text-white"
                        : "bg-gray-100 dark:bg-white/10 text-muted-foreground",
                    )}
                  >
                    {tabCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
