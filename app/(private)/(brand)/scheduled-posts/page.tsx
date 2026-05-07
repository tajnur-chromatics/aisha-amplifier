"use client";

import { useState } from "react";
import { ScheduledPostsHeader } from "./components/scheduled-posts-header";
import { ScheduledPostsCardView } from "./components/scheduled-posts-card-view";
import { ScheduledPostsCalendarView } from "./components/scheduled-posts-calendar-view";
import type { PlatformType } from "@/features/scheduling/types";

export default function ScheduledPostsPage() {
  const [viewMode, setViewMode] = useState<"cards" | "calendar">("cards");
  const [selectedPlatform, setSelectedPlatform] = useState<PlatformType | "all">("all");
  const [publishedFilter, setPublishedFilter] = useState<"all" | "published" | "not-published">("not-published");

  return (
    <div className="flex flex-col h-full">
      {/* Header with filters and view toggle */}
      <ScheduledPostsHeader
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        selectedPlatform={selectedPlatform}
        onPlatformChange={setSelectedPlatform}
        publishedFilter={publishedFilter}
        onPublishedFilterChange={setPublishedFilter}
      />

      {/* Content area */}
      <div className="flex-1 overflow-hidden">
        {viewMode === "cards" ? (
          <ScheduledPostsCardView
            selectedPlatform={selectedPlatform}
            publishedFilter={publishedFilter}
          />
        ) : (
          <ScheduledPostsCalendarView
            selectedPlatform={selectedPlatform}
            publishedFilter={publishedFilter}
          />
        )}
      </div>
    </div>
  );
}
