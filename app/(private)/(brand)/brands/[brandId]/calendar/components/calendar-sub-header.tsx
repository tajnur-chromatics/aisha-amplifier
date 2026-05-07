"use client";

import type { PlatformType } from "@/features/scheduling/types";
import type { CalendarTabId, PostTypeFilter } from "../types";
import { AllBrandsSubHeader } from "./all-brands-sub-header";

export type AllBrandsPlatformFilter = "all" | PlatformType;

interface CalendarSubHeaderProps {
  activeTab: CalendarTabId;
  // Filter props
  filters?: {
    selectedPlatform: AllBrandsPlatformFilter;
    onPlatformChange: (platform: AllBrandsPlatformFilter) => void;
    selectedPageId?: string;
    onPageChange: (pageId: string | undefined) => void;
    selectedPostType: PostTypeFilter;
    onPostTypeChange: (postType: PostTypeFilter) => void;
  };
}

export function CalendarSubHeader({ activeTab, filters }: CalendarSubHeaderProps) {
  // Show filters for all calendar tabs (not AI Planning)
  const showFilters = activeTab !== "ai-planning";

  if (showFilters && filters) {
    return (
      <AllBrandsSubHeader
        selectedPlatform={filters.selectedPlatform}
        onPlatformChange={filters.onPlatformChange}
        selectedPageId={filters.selectedPageId}
        onPageChange={filters.onPageChange}
        selectedPostType={filters.selectedPostType}
        onPostTypeChange={filters.onPostTypeChange}
      />
    );
  }

  return null;
}
