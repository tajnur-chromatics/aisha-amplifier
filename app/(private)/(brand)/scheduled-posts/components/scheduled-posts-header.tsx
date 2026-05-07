"use client";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { PlatformType } from "@/features/scheduling/types";
import { Calendar, LayoutGrid } from "lucide-react";
import InstagramLogo from "@/assets/logos/instagram";
import FacebookLogo from "@/assets/logos/facebook";
import TikTokLogo from "@/assets/logos/tiktok";

interface ScheduledPostsHeaderProps {
  viewMode: "cards" | "calendar";
  onViewModeChange: (mode: "cards" | "calendar") => void;
  selectedPlatform: PlatformType | "all";
  onPlatformChange: (platform: PlatformType | "all") => void;
  publishedFilter: "all" | "published" | "not-published";
  onPublishedFilterChange: (filter: "all" | "published" | "not-published") => void;
}

export function ScheduledPostsHeader({
  viewMode,
  onViewModeChange,
  selectedPlatform,
  onPlatformChange,
  publishedFilter,
  onPublishedFilterChange,
}: ScheduledPostsHeaderProps) {
  return (
    <div className="border-b bg-background">
      <div className="flex flex-col gap-4 p-6">
        {/* Title and View Toggle */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              Scheduled Posts
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Manage your scheduled content across all platforms
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          {/* Published Status Filter - Left Side */}
          <Select
            value={publishedFilter}
            onValueChange={(value) =>
              onPublishedFilterChange(value as "all" | "published" | "not-published")
            }
          >
            <SelectTrigger className="w-full sm:w-[200px]">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Posts</SelectItem>
              <SelectItem value="published">Published</SelectItem>
              <SelectItem value="not-published">Not Published</SelectItem>
            </SelectContent>
          </Select>

          {/* Right Side - Platform Filter & View Toggle */}
          <div className="flex items-center gap-3 w-full sm:w-auto">
            {/* Platform Filter */}
            <Select
              value={selectedPlatform}
              onValueChange={(value) =>
                onPlatformChange(value as PlatformType | "all")
              }
            >
              <SelectTrigger className="w-full sm:w-[200px]">
                <SelectValue placeholder="All Platforms" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Platforms</SelectItem>
                <SelectItem value="instagram">
                  <div className="flex items-center gap-2">
                    <InstagramLogo className="w-4 h-4" />
                    Instagram
                  </div>
                </SelectItem>
                <SelectItem value="facebook">
                  <div className="flex items-center gap-2">
                    <FacebookLogo className="w-4 h-4" />
                    Facebook
                  </div>
                </SelectItem>
                <SelectItem value="tiktok">
                  <div className="flex items-center gap-2">
                    <TikTokLogo className="w-4 h-4" />
                    TikTok
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>

            {/* View Toggle */}
            <div className="hidden md:flex items-center gap-2 bg-muted rounded-lg p-1">
              <Button
                variant={viewMode === "cards" ? "default" : "ghost"}
                size="sm"
                onClick={() => onViewModeChange("cards")}
                className="gap-2"
              >
                <LayoutGrid className="h-4 w-4" />
                <span className="hidden sm:inline">Cards</span>
              </Button>
              <Button
                variant={viewMode === "calendar" ? "default" : "ghost"}
                size="sm"
                onClick={() => onViewModeChange("calendar")}
                className="gap-2"
              >
                <Calendar className="h-4 w-4" />
                <span className="hidden sm:inline">Calendar</span>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
