"use client";

import type { ExtendedPlatformType, ContentTypeFilter } from "../types";
import { PlatformIconRow } from "./platform-icon-row";
import { ContentTypeTabs } from "./content-type-tabs";

interface PlatformViewSubHeaderProps {
  selectedPlatforms: ExtendedPlatformType[];
  onPlatformToggle: (platform: ExtendedPlatformType) => void;
  selectedContentType: ContentTypeFilter;
  onContentTypeChange: (type: ContentTypeFilter) => void;
  contentTypeCounts?: Partial<Record<ContentTypeFilter, number>>;
}

export function PlatformViewSubHeader({
  selectedPlatforms,
  onPlatformToggle,
  selectedContentType,
  onContentTypeChange,
  contentTypeCounts,
}: PlatformViewSubHeaderProps) {
  return (
    <div className="bg-white dark:bg-card p-3 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
      {/* Platform Icons */}
      <PlatformIconRow
        selectedPlatforms={selectedPlatforms}
        onPlatformToggle={onPlatformToggle}
      />

      {/* Content Type Tabs */}
      <div className="overflow-x-auto scrollbar-hide">
        <ContentTypeTabs
          activeType={selectedContentType}
          onTypeChange={onContentTypeChange}
          counts={contentTypeCounts}
        />
      </div>
    </div>
  );
}
