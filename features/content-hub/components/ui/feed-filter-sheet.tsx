"use client";

import { Funnel, RotateCcw, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { FacebookAnalyticsParams } from "@/features/content-hub/types/facebook-analytics-types";

export interface FeedFilterSheetProps {
  isOpen: boolean;
  onClose: () => void;
  currentParams: FacebookAnalyticsParams;
  onApplyFilters: (params: FacebookAnalyticsParams) => void;
}

// Filter options based on API
const PLATFORM_OPTIONS = [
  { value: "all", label: "All Platforms" },
  { value: "facebook", label: "Facebook" },
  { value: "instagram", label: "Instagram" },
];

const CONTENT_TYPE_OPTIONS = [
  { value: "all", label: "All Content Types" },
  { value: "technology", label: "Technology" },
  { value: "fashion", label: "Fashion" },
  { value: "food", label: "Food" },
  { value: "travel", label: "Travel" },
  { value: "lifestyle", label: "Lifestyle" },
  { value: "business", label: "Business" },
  { value: "entertainment", label: "Entertainment" },
  { value: "sports", label: "Sports" },
  { value: "health", label: "Health" },
  { value: "education", label: "Education" },
];

const SENTIMENT_OPTIONS = [
  { value: "all", label: "All Sentiments" },
  { value: "positive", label: "Positive" },
  { value: "strongly_positive", label: "Strongly Positive" },
  { value: "neutral", label: "Neutral" },
  { value: "negative", label: "Negative" },
  { value: "strongly_negative", label: "Strongly Negative" },
];

const PAGE_SIZE_OPTIONS = [
  { value: "10", label: "10 per page" },
  { value: "20", label: "20 per page" },
  { value: "50", label: "50 per page" },
  { value: "100", label: "100 per page" },
];

export function FeedFilterSheet({ isOpen, onClose, currentParams, onApplyFilters }: FeedFilterSheetProps) {
  const [filters, setFilters] = useState<FacebookAnalyticsParams>({
    UserPrompt: "",
    Platform: "all",
    ContentType: "all",
    Sentiment: "all",
    PageSize: 10,
  });

  // Sync with current params when sheet opens
  useEffect(() => {
    if (isOpen) {
      setFilters({
        UserPrompt: currentParams.UserPrompt || "",
        Platform: currentParams.Platform || "all",
        ContentType: currentParams.ContentType || "all",
        Sentiment: currentParams.Sentiment || "all",
        PageSize: currentParams.PageSize || 10,
      });
    }
  }, [isOpen, currentParams]);

  const handleInputChange = (field: keyof FacebookAnalyticsParams, value: string | number) => {
    setFilters((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleApply = () => {
    // Clean up 'all' values to undefined for API
    const cleanedFilters: FacebookAnalyticsParams = {
      PageNumber: 1, // Reset to first page on filter change
      PageSize: filters.PageSize,
    };

    if (filters.UserPrompt?.trim()) {
      cleanedFilters.UserPrompt = filters.UserPrompt.trim();
    }
    if (filters.Platform && filters.Platform !== "all") {
      cleanedFilters.Platform = filters.Platform;
    }
    if (filters.ContentType && filters.ContentType !== "all") {
      cleanedFilters.ContentType = filters.ContentType;
    }
    if (filters.Sentiment && filters.Sentiment !== "all") {
      cleanedFilters.Sentiment = filters.Sentiment;
    }

    onApplyFilters(cleanedFilters);
    onClose();
  };

  const handleResetAndApply = () => {
    const resetFilters: FacebookAnalyticsParams = {
      PageNumber: 1,
      PageSize: 10,
    };
    onApplyFilters(resetFilters);
    onClose();
  };

  // Count active filters (ignore 'all' values)
  const activeFilterCount = [
    filters.UserPrompt,
    filters.Platform !== "all" ? filters.Platform : null,
    filters.ContentType !== "all" ? filters.ContentType : null,
    filters.Sentiment !== "all" ? filters.Sentiment : null,
  ].filter(Boolean).length;

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      {/* Glass Blur Overlay */}
      <div
        className={`fixed inset-0 z-[49] bg-black/10 backdrop-blur-sm transition-opacity duration-300 ${
          isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        onClick={onClose}
      />

      <SheetContent
        side="right"
        className="w-full md:w-[400px] p-0 overflow-hidden [&>button]:hidden z-[50] bg-white/75 dark:bg-[#01020D]"
      >
        <SheetHeader className="sticky top-0 z-10 border-b px-6 py-4">
          <div className="flex items-center justify-between">
            <SheetTitle className="flex items-center gap-2 text-xl">
              <Funnel className="w-5 h-5" /> Filters
              {activeFilterCount > 0 && (
                <span className="ml-2 px-2 py-0.5 text-xs font-medium bg-primary text-white rounded-full">
                  {activeFilterCount}
                </span>
              )}
            </SheetTitle>
            <Button variant="ghost" size="icon" onClick={onClose} className="h-8 w-8 rounded-full">
              <X className="h-5 w-5" />
              <span className="sr-only">Close</span>
            </Button>
          </div>
        </SheetHeader>

        <div className="overflow-y-auto h-[calc(100vh-160px)] px-6 py-4">
          {/* Search / User Prompt */}
          <div className="mb-6">
            <Label htmlFor="userPrompt" className="text-sm font-medium mb-2 block">
              Search
            </Label>
            <Input
              id="userPrompt"
              placeholder="Search posts..."
              value={filters.UserPrompt || ""}
              onChange={(e) => handleInputChange("UserPrompt", e.target.value)}
              className="h-11 rounded-xl bg-white/20 dark:bg-white/5 border-white/30 dark:border-white/10"
            />
          </div>

          {/* Platform */}
          <div className="mb-6">
            <Label htmlFor="platform" className="text-sm font-medium mb-2 block">
              Platform
            </Label>
            <Select value={filters.Platform || "all"} onValueChange={(value) => handleInputChange("Platform", value)}>
              <SelectTrigger className="h-11 rounded-xl bg-white/20 dark:bg-white/5 border-white/30 dark:border-white/10">
                <SelectValue placeholder="Select platform" />
              </SelectTrigger>
              <SelectContent>
                {PLATFORM_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Content Type */}
          <div className="mb-6">
            <Label htmlFor="contentType" className="text-sm font-medium mb-2 block">
              Content Type
            </Label>
            <Select
              value={filters.ContentType || "all"}
              onValueChange={(value) => handleInputChange("ContentType", value)}
            >
              <SelectTrigger className="h-11 rounded-xl bg-white/20 dark:bg-white/5 border-white/30 dark:border-white/10">
                <SelectValue placeholder="Select content type" />
              </SelectTrigger>
              <SelectContent>
                {CONTENT_TYPE_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Sentiment */}
          <div className="mb-6">
            <Label htmlFor="sentiment" className="text-sm font-medium mb-2 block">
              Sentiment
            </Label>
            <Select value={filters.Sentiment || "all"} onValueChange={(value) => handleInputChange("Sentiment", value)}>
              <SelectTrigger className="h-11 rounded-xl bg-white/20 dark:bg-white/5 border-white/30 dark:border-white/10">
                <SelectValue placeholder="Select sentiment" />
              </SelectTrigger>
              <SelectContent>
                {SENTIMENT_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Page Size */}
          <div className="mb-6">
            <Label htmlFor="pageSize" className="text-sm font-medium mb-2 block">
              Results Per Page
            </Label>
            <Select
              value={String(filters.PageSize || 10)}
              onValueChange={(value) => handleInputChange("PageSize", parseInt(value))}
            >
              <SelectTrigger className="h-11 rounded-xl bg-white/20 dark:bg-white/5 border-white/30 dark:border-white/10">
                <SelectValue placeholder="Select page size" />
              </SelectTrigger>
              <SelectContent>
                {PAGE_SIZE_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="sticky bottom-0 border-t px-6 py-4">
          <div className="flex items-center gap-3">
            <Button variant="outline" className="flex-1 h-11 rounded-xl" onClick={handleResetAndApply}>
              <RotateCcw className="w-4 h-4 mr-2" />
              Reset
            </Button>
            <Button className="flex-1 h-11 rounded-xl" onClick={handleApply}>
              Apply Filters
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
