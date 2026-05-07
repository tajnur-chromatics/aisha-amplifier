"use client";

import { ArrowRight, Search, X } from "lucide-react";
import { KeyboardEvent, ReactNode, useState } from "react";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { TabCountMap } from "@/features/engagement-center/hooks/use-comment-counts";
import { StatusFilter } from "@/features/engagement-center/types/aisha-comment-types";
import { cn } from "@/lib/utils";

interface CommentsListHeaderProps {
  // Mobile Filter Button from parent
  mobileFilterButton?: ReactNode;

  // Search
  searchQuery: string;
  onSearchChange: (query: string) => void;

  // Tabs
  currentTab: StatusFilter | "All";
  onTabChange: (val: string) => void;
  tabs: { value: StatusFilter | "All"; label: string }[];

  // Tab Counts
  tabCounts: TabCountMap | null;
  isCountsLoading: boolean;
}

export function CommentsListHeader({
  mobileFilterButton,
  searchQuery,
  onSearchChange,
  currentTab,
  onTabChange,
  tabs,
  tabCounts,
  isCountsLoading,
}: CommentsListHeaderProps) {
  // Local search state
  const [localSearchQuery, setLocalSearchQuery] = useState(searchQuery);

  const hasSearchInput = localSearchQuery.trim().length > 0;
  const isSearchDifferent = localSearchQuery.trim() !== searchQuery;

  const handleSearchSubmit = () => {
    onSearchChange(localSearchQuery.trim());
  };

  const handleClearSearch = () => {
    setLocalSearchQuery("");
    onSearchChange("");
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleSearchSubmit();
    }
  };

  const tabTriggerClass =
    "rounded-lg data-[state=active]:bg-white/55 dark:data-[state=active]:bg-white/10 font-normal cursor-pointer";

  return (
    <div className="border-b border-gray-200 dark:border-muted">
      <div className="flex items-center gap-2 p-4 h-[72px]">
        {/* Mobile Filter Button */}
        {mobileFilterButton}

        {/* Search Input */}
        <div className="flex-1 flex items-center gap-2 h-9.5 p-3 rounded-xl bg-gray-100 dark:bg-secondary">
          <Search className="h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search Conversation"
            value={localSearchQuery}
            onChange={(e) => setLocalSearchQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            className="flex-1 pl-1 h-full border-0 bg-transparent! text-sm font-normal leading-[140%] placeholder:text-left focus-visible:ring-0 focus-visible:ring-offset-0 shadow-none"
          />

          {/* Clear button */}
          {searchQuery && (
            <button
              onClick={handleClearSearch}
              className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
              title="Clear search"
            >
              <X className="h-4 w-4 text-muted-foreground" />
            </button>
          )}

          {/* Submit button */}
          {hasSearchInput && isSearchDifferent && (
            <button
              onClick={handleSearchSubmit}
              className="w-10 h-10 rounded-full bg-primary flex items-center justify-center hover:bg-primary/90 transition-colors shrink-0"
              title="Search"
            >
              <ArrowRight className="h-4 w-4 text-primary-foreground" />
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="xl:hidden px-4 pb-3">
        <Tabs value={currentTab} onValueChange={onTabChange} className="w-full">
          <TabsList className="w-full bg-[#bec8db33] dark:bg-white/5 rounded-lg p-1 h-10">
            {tabs.map((tab) => {
              const isActive = tab.value === currentTab;
              return (
                <TabsTrigger key={tab.value} value={tab.value} className={tabTriggerClass}>
                  <span className={cn("text-sm", isActive && "text-primary font-medium")}>{tab.label}</span>
                  <span className="text-sm text-center inline-flex items-center">
                    {isCountsLoading ? (
                      <span className="inline-block w-5 h-4 bg-gray-200 dark:bg-white/10 rounded animate-pulse" />
                    ) : (
                      (tabCounts?.[tab.value] ?? 0)
                    )}
                  </span>
                </TabsTrigger>
              );
            })}
          </TabsList>
        </Tabs>
      </div>
    </div>
  );
}
