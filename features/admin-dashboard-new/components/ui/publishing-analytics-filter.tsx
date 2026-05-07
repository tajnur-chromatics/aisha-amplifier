"use client";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Filter, X } from "lucide-react";
import FacebookLogo from "@/assets/logos/facebook";
import InstagramLogo from "@/assets/logos/instagram";
import TikTokColorfulLogo from "@/assets/logos/tiktok-colorful";

interface AnalyticsFiltersProps {
  selectedPlatform: string;
  onPlatformChange: (platform: string) => void;
  selectedContentType: string;
  onContentTypeChange: (type: string) => void;
}

export function AnalyticsFilters({
  selectedPlatform,
  onPlatformChange,
  selectedContentType,
  onContentTypeChange,
}: AnalyticsFiltersProps) {
  const hasActiveFilters =
    selectedPlatform !== "All" || selectedContentType !== "All";

  const handleClearFilters = () => {
    onPlatformChange("All");
    onContentTypeChange("All");
  };

  const getPlatformIcon = (platform: string) => {
    switch (platform) {
      case "Facebook":
        return <FacebookLogo className="h-4 w-4" />;
      case "Instagram":
        return <InstagramLogo className="h-4 w-4" />;
      case "TikTok":
        return <TikTokColorfulLogo className="h-4 w-4" />;
      default:
        return null;
    }
  };

  return (
    <div className="rounded-lg border bg-card p-4 shadow-sm">
      <div className="flex flex-col gap-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium">Filters</span>
            {hasActiveFilters && (
              <Badge variant="secondary" className="text-xs">
                {(selectedPlatform !== "All" ? 1 : 0) +
                  (selectedContentType !== "All" ? 1 : 0)}{" "}
                active
              </Badge>
            )}
          </div>
          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClearFilters}
              className="h-8 px-2 text-xs text-muted-foreground hover:text-foreground"
            >
              <X className="h-3 w-3 mr-1" />
              Clear all
            </Button>
          )}
        </div>

        {/* Filter Controls */}
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Platform Filter */}
          <div className="flex-1 min-w-0">
            <label className="text-xs font-medium text-muted-foreground mb-1.5 block">
              Platform
            </label>
            <Select value={selectedPlatform} onValueChange={onPlatformChange}>
              <SelectTrigger className="w-full bg-white/40">
                <SelectValue>
                  <span className="flex items-center gap-2">
                    {getPlatformIcon(selectedPlatform)}
                    {selectedPlatform}
                  </span>
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">
                  <span className="flex items-center gap-2">All Platforms</span>
                </SelectItem>
                <SelectItem value="Facebook">
                  <span className="flex items-center gap-2">
                    <FacebookLogo className="h-4 w-4" />
                    Facebook
                  </span>
                </SelectItem>
                <SelectItem value="Instagram">
                  <span className="flex items-center gap-2">
                    <InstagramLogo className="h-4 w-4" />
                    Instagram
                  </span>
                </SelectItem>
                <SelectItem value="TikTok">
                  <span className="flex items-center gap-2">
                    <TikTokColorfulLogo className="h-4 w-4" />
                    TikTok
                  </span>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Content Type Filter */}
          <div className="flex-1 min-w-0">
            <label className="text-xs font-medium text-muted-foreground mb-1.5 block">
              Content Type
            </label>
            <Select
              value={selectedContentType}
              onValueChange={onContentTypeChange}
            >
              <SelectTrigger className="w-full bg-white/40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Types</SelectItem>
                <SelectItem value="Image">Image</SelectItem>
                <SelectItem value="Post">Post</SelectItem>
                <SelectItem value="Reel">Reel</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Active Filters Display */}
        {hasActiveFilters && (
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t">
            <span className="text-xs text-muted-foreground">Active:</span>
            {selectedPlatform !== "All" && (
              <Badge
                variant="outline"
                className="flex items-center gap-1.5 pr-1 cursor-pointer hover:bg-destructive/10 hover:border-destructive/50 transition-colors"
                onClick={() => onPlatformChange("All")}
              >
                {getPlatformIcon(selectedPlatform)}
                <span>{selectedPlatform}</span>
                <X className="h-3 w-3 ml-0.5 hover:text-destructive" />
              </Badge>
            )}
            {selectedContentType !== "All" && (
              <Badge
                variant="outline"
                className="flex items-center gap-1.5 pr-1 cursor-pointer hover:bg-destructive/10 hover:border-destructive/50 transition-colors"
                onClick={() => onContentTypeChange("All")}
              >
                <span>{selectedContentType}</span>
                <X className="h-3 w-3 ml-0.5 hover:text-destructive" />
              </Badge>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
