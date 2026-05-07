"use client";

import { X } from "lucide-react";
import type { TabCountMap } from "@/features/engagement-center/hooks/use-comment-counts";
import {
  APIPlatform,
  APISentimentParam,
  DateFilterOption,
  FilterState,
  StatusFilter,
} from "@/features/engagement-center/types/aisha-comment-types";
// Helper Functions
import { getDateDaysAgo, getTodayFormatted } from "@/features/engagement-center/utils/date-utils";
import { ContentTypeFilter } from "./content-type-filter";
import { DateRangeFilter } from "./date-range-filter";
// Extracted Components
import { InteractionTypeFilter } from "./interaction-type-filter";
import { PlatformFilter } from "./platform-filter";
import { SentimentFilter } from "./sentiment-filter";

// COMPONENT PROPS

interface FilterSectionProps {
  className?: string;
  filters: FilterState;
  onFiltersChange: (filters: FilterState) => void;
  onResetFilters: () => void;
  commentsCount?: number;
  closeButton?: React.ReactNode;
  showStatusTabs?: boolean;
  statusFilter?: StatusFilter | null;
  onStatusFilterChange?: (status: StatusFilter | null) => void;
  tabCounts?: TabCountMap | null;
  isCountsLoading?: boolean;
  connectedPlatforms?: Set<string>;
}

// FILTER SECTION COMPONENT

export function FilterSection({
  className = "",
  filters,
  onFiltersChange,
  onResetFilters,
  commentsCount = 0,
  closeButton,
  showStatusTabs = false,
  statusFilter,
  onStatusFilterChange,
  tabCounts,
  isCountsLoading,
  connectedPlatforms,
}: FilterSectionProps) {
  // Handlers

  const handlePlatformSelect = (platform: APIPlatform) => {
    const newPlatform = filters.platform === platform ? null : platform;
    onFiltersChange({ ...filters, platform: newPlatform, profiles: [] });
  };

  const handleSentimentSelect = (sentiment: APISentimentParam) => {
    const newSentiment = filters.sentiment === sentiment ? null : sentiment;
    onFiltersChange({ ...filters, sentiment: newSentiment });
  };

  const handleContentTypeChange = (contentType: number | null) => {
    onFiltersChange({ ...filters, contentType });
  };

  const handleDateRangeChange = (value: DateFilterOption) => {
    if (value === "custom") {
      onFiltersChange({
        ...filters,
        dateRange: value,
        customDateRange: {
          startDate: getDateDaysAgo(30),
          endDate: getTodayFormatted(),
        },
      });
    } else {
      onFiltersChange({ ...filters, dateRange: value });
    }
  };

  const handleCustomStartDateChange = (startDate: string) => {
    onFiltersChange({
      ...filters,
      customDateRange: {
        ...filters.customDateRange,
        startDate,
      },
    });
  };

  const handleCustomEndDateChange = (endDate: string) => {
    onFiltersChange({
      ...filters,
      customDateRange: {
        ...filters.customDateRange,
        endDate,
      },
    });
  };

  // Check if any filter is active
  const hasActiveFilters = filters.platform !== null || filters.sentiment !== null || filters.dateRange !== "all-time";

  // Render

  return (
    <div className={`h-full flex flex-col ${className}`}>
      {/* Header - Fixed */}
      <div className="flex-shrink-0 flex items-center justify-between px-4 border-b border-gray-200 dark:border-muted h-[73px]">
        <div className="flex items-center gap-2">
          {closeButton}
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Engagement Center</h2>
        </div>
      </div>

      {/* Filter Groups - Scrollable */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <InteractionTypeFilter
          count={commentsCount}
          showStatusTabs={showStatusTabs}
          statusFilter={statusFilter}
          onStatusFilterChange={onStatusFilterChange}
          tabCounts={tabCounts}
          isCountsLoading={isCountsLoading}
        />

        <PlatformFilter
          selectedPlatform={filters.platform}
          onSelect={handlePlatformSelect}
          connectedPlatforms={connectedPlatforms}
        />

        <SentimentFilter selectedSentiment={filters.sentiment} onSelect={handleSentimentSelect} />

        <ContentTypeFilter selectedContentType={filters.contentType} onChange={handleContentTypeChange} />

        <DateRangeFilter
          dateRange={filters.dateRange}
          customStartDate={filters.customDateRange?.startDate}
          customEndDate={filters.customDateRange?.endDate}
          onDateRangeChange={handleDateRangeChange}
          onCustomStartDateChange={handleCustomStartDateChange}
          onCustomEndDateChange={handleCustomEndDateChange}
        />
      </div>

      {/* Clear Filter Button - Fixed Footer */}
      {hasActiveFilters && (
        <div className="flex-shrink-0 p-4 border-t border-gray-200 dark:border-muted">
          <button
            onClick={onResetFilters}
            className="w-full flex items-center justify-center gap-1 py-3 px-2.5 rounded-lg text-[#FF6467] hover:text-red-600 cursor-pointer bg-[#F6F6F6] dark:bg-white/10"
          >
            <X className="w-4" />
            <span className="text-sm">Clear Filter</span>
          </button>
        </div>
      )}
    </div>
  );
}
