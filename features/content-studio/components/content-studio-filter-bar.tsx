"use client";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { ContentStudioTabId, ContentTypeFilter, PlatformFilter, SortOption } from "../types";
import { CONTENT_STUDIO_TABS } from "../types";
import { ContentStudioFilters } from "./content-studio-filters";
import { ContentStudioTabNav } from "./content-studio-tab-nav";

interface ContentStudioFilterBarProps {
  activeTab: ContentStudioTabId;
  onTabChange: (tab: ContentStudioTabId) => void;
  selectedPlatform: PlatformFilter;
  onPlatformChange: (platform: PlatformFilter) => void;
  selectedType: ContentTypeFilter;
  onTypeChange: (type: ContentTypeFilter) => void;
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
}

export function ContentStudioFilterBar({
  activeTab,
  onTabChange,
  selectedPlatform,
  onPlatformChange,
  selectedType,
  onTypeChange,
  sortBy,
  onSortChange,
}: ContentStudioFilterBarProps) {
  return (
    <div className="px-1 py-3.5">
      {/* Desktop (lg+): Single row — tab bar + filters */}
      <div className="hidden xl:flex  items-center justify-between gap-3">
        <div className="min-w-0 overflow-x-auto scrollbar-hide">
          <ContentStudioTabNav activeTab={activeTab} onTabChange={onTabChange} />
        </div>
        <div className="shrink-0">
          <ContentStudioFilters
            selectedPlatform={selectedPlatform}
            onPlatformChange={onPlatformChange}
            selectedType={selectedType}
            onTypeChange={onTypeChange}
            sortBy={sortBy}
            onSortChange={onSortChange}
            isUnscheduledTab={activeTab === "unscheduled"}
          />
        </div>
      </div>

      {/* Mobile / Tablet (< lg): Select dropdown + filters stacked */}
      <div className="xl:hidden space-y-3">
        <Select value={activeTab} onValueChange={(val) => onTabChange(val as ContentStudioTabId)}>
          <SelectTrigger className="w-full h-11! rounded-xl bg-white dark:bg-muted border-gray-200 dark:border-white/10 shadow-sm font-medium text-sm transition-shadow duration-200 focus:shadow-md focus:border-primary/30">
            <SelectValue placeholder="Select tab" />
          </SelectTrigger>
          <SelectContent className="rounded-xl">
            {CONTENT_STUDIO_TABS.map((tab) => (
              <SelectItem key={tab.id} value={tab.id} className="rounded-lg cursor-pointer">
                {tab.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <ContentStudioFilters
          selectedPlatform={selectedPlatform}
          onPlatformChange={onPlatformChange}
          selectedType={selectedType}
          onTypeChange={onTypeChange}
          sortBy={sortBy}
          onSortChange={onSortChange}
          isUnscheduledTab={activeTab === "unscheduled"}
        />
      </div>
    </div>
  );
}
