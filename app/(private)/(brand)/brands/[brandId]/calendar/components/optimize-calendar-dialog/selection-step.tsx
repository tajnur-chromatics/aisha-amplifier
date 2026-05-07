"use client";

import { DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import AiIcon from "@/assets/icons/ai-icon";
import FacebookLogo from "@/assets/logos/facebook";
import InstagramLogo from "@/assets/logos/instagram";
import TikTokLogo from "@/assets/logos/tiktok";
import YoutubeLogo from "@/assets/logos/youtube";
import XLogo from "@/assets/logos/x";
import { Sparkles } from "lucide-react";
import type { SelectionStepProps } from "./types";

export function SelectionStep({
  brands,
  dateRange,
  selectedBrands,
  selectedPlatforms,
  onDateRangeChange,
  onBrandToggle,
  onAllBrandsToggle,
  onPlatformToggle,
  onCancel,
  onAnalyze,
}: SelectionStepProps) {
  const allBrandsChecked =
    brands && brands.length > 0 && selectedBrands.size === brands.length;
  const someBrandsChecked = selectedBrands.size > 0 && !allBrandsChecked;

  return (
    <>
      {/* Header */}
      <DialogHeader className="px-4 py-5 border-b border-border space-y-1">
        <div className="flex items-center gap-2">
          <div className="h-11 w-11 rounded-[10px] bg-info/5 flex items-center justify-center">
            <AiIcon className="h-6 w-6" />
          </div>
          <div className="flex flex-col gap-1">
            <DialogTitle className="text-xl font-semibold text-primary leading-tight">
              Optimize Calendar with AI
            </DialogTitle>
            <p className="text-[13px] font-medium text-muted-foreground leading-tight">
              Select scope for optimization
            </p>
          </div>
        </div>
      </DialogHeader>

      {/* Content */}
      <div className="flex flex-col justify-between p-5 space-y-4">
        <div className="space-y-4">
          {/* Date Range */}
          <div className="space-y-4">
            <h3 className="text-base font-semibold text-primary leading-tight">
              Date Range
            </h3>
            <div className="space-y-2">
              {/* This Week */}
              <button
                onClick={() => onDateRangeChange("this-week")}
                className={cn(
                  "w-full flex items-center justify-between p-3.5 rounded-xl border border-border transition-colors hover:bg-muted/50 cursor-pointer",
                  dateRange === "this-week" && "bg-muted/30"
                )}
              >
                <span className="text-[15px] font-medium text-secondary-foreground leading-tight">
                  This Week
                </span>
                <div
                  className={cn(
                    "h-4 w-4 rounded-[3px] border border-muted-foreground transition-all",
                    dateRange === "this-week" &&
                      "bg-primary border-primary flex items-center justify-center"
                  )}
                >
                  {dateRange === "this-week" && (
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                      <path
                        d="M10 3L4.5 8.5L2 6"
                        stroke="white"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                </div>
              </button>

              {/* Last 7 Days */}
              <button
                onClick={() => onDateRangeChange("last-7-days")}
                className={cn(
                  "w-full flex items-center justify-between p-3.5 rounded-xl border border-border transition-colors hover:bg-muted/50 cursor-pointer",
                  dateRange === "last-7-days" && "bg-muted/30"
                )}
              >
                <span className="text-[15px] font-medium text-secondary-foreground leading-tight">
                  Last 7 Days
                </span>
                <div
                  className={cn(
                    "h-4 w-4 rounded-[3px] border border-muted-foreground transition-all",
                    dateRange === "last-7-days" &&
                      "bg-primary border-primary flex items-center justify-center"
                  )}
                >
                  {dateRange === "last-7-days" && (
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                      <path
                        d="M10 3L4.5 8.5L2 6"
                        stroke="white"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                </div>
              </button>

              {/* Custom Range */}
              <button
                onClick={() => onDateRangeChange("custom")}
                className={cn(
                  "w-full flex items-center justify-between p-3.5 rounded-xl border border-border transition-colors hover:bg-muted/50 cursor-pointer",
                  dateRange === "custom" && "bg-muted/30"
                )}
              >
                <span className="text-[15px] font-medium text-secondary-foreground leading-tight">
                  Custom Range
                </span>
                <div
                  className={cn(
                    "h-4 w-4 rounded-[3px] border border-muted-foreground transition-all",
                    dateRange === "custom" &&
                      "bg-primary border-primary flex items-center justify-center"
                  )}
                >
                  {dateRange === "custom" && (
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                      <path
                        d="M10 3L4.5 8.5L2 6"
                        stroke="white"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                </div>
              </button>
            </div>
          </div>

          {/* Brands */}
          <div className="space-y-4">
            <h3 className="text-base font-semibold text-primary leading-tight">
              Brands
            </h3>
            <div className="space-y-2">
              <div className="grid grid-cols-2 gap-2">
                {/* All Brands */}
                <div
                  role="button"
                  tabIndex={0}
                  onClick={onAllBrandsToggle}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onAllBrandsToggle();
                    }
                  }}
                  className="flex items-center justify-between p-3 rounded-xl border border-border transition-colors hover:bg-muted/50 min-h-[3rem] cursor-pointer"
                >
                  <span className="text-[15px] font-medium text-secondary-foreground leading-tight">
                    All Brands
                  </span>
                  <Checkbox
                    checked={allBrandsChecked}
                    className="pointer-events-none"
                    data-state={
                      someBrandsChecked
                        ? "indeterminate"
                        : allBrandsChecked
                          ? "checked"
                          : "unchecked"
                    }
                  />
                </div>

                {/* Individual Brands */}
                {brands?.slice(0, 3).map((brand) => (
                  <div
                    key={brand.brandId}
                    role="button"
                    tabIndex={0}
                    onClick={() => onBrandToggle(brand.brandId)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onBrandToggle(brand.brandId);
                      }
                    }}
                    className="flex items-center justify-between p-3 rounded-xl border border-border transition-colors hover:bg-muted/50 min-h-[3rem] cursor-pointer"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      {brand.logoUrl ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={brand.logoUrl}
                          alt=""
                          className="h-6 w-6 rounded-full shrink-0 object-cover"
                        />
                      ) : (
                        <div className="h-6 w-6 rounded-full shrink-0 bg-muted" />
                      )}
                      <span className="text-[15px] font-medium text-secondary-foreground leading-tight truncate">
                        {brand.name}
                      </span>
                    </div>
                    <Checkbox
                      checked={selectedBrands.has(brand.brandId)}
                      className="pointer-events-none shrink-0"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Platforms */}
          <div className="space-y-4">
            <h3 className="text-base font-semibold text-primary leading-tight">
              Platforms
            </h3>
            <div className="flex flex-col gap-2">
              <div className="grid grid-cols-3 gap-2">
                {/* Facebook */}
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => onPlatformToggle("facebook")}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onPlatformToggle("facebook");
                    }
                  }}
                  className="flex items-center justify-between p-3 rounded-xl border border-border transition-colors hover:bg-muted/50 cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <FacebookLogo className="h-[1.125rem] w-[1.125rem]" />
                    <span className="text-[15px] font-medium text-secondary-foreground leading-none">
                      Facebook
                    </span>
                  </div>
                  <Checkbox
                    checked={selectedPlatforms.has("facebook")}
                    className="pointer-events-none"
                  />
                </div>

                {/* Instagram */}
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => onPlatformToggle("instagram")}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onPlatformToggle("instagram");
                    }
                  }}
                  className="flex items-center justify-between p-3 rounded-xl border border-border transition-colors hover:bg-muted/50 cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <InstagramLogo className="h-[1.125rem] w-[1.125rem]" />
                    <span className="text-[15px] font-medium text-secondary-foreground leading-none">
                      Instagram
                    </span>
                  </div>
                  <Checkbox
                    checked={selectedPlatforms.has("instagram")}
                    className="pointer-events-none"
                  />
                </div>

                {/* TikTok */}
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => onPlatformToggle("tiktok")}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onPlatformToggle("tiktok");
                    }
                  }}
                  className="flex items-center justify-between p-3 rounded-xl border border-border transition-colors hover:bg-muted/50 cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <TikTokLogo className="h-[1.125rem] w-[1.125rem]" />
                    <span className="text-[15px] font-medium text-secondary-foreground leading-none">
                      TikTok
                    </span>
                  </div>
                  <Checkbox
                    checked={selectedPlatforms.has("tiktok")}
                    className="pointer-events-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {/* YouTube */}
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => onPlatformToggle("youtube")}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onPlatformToggle("youtube");
                    }
                  }}
                  className="flex items-center justify-between p-3 rounded-xl border border-border transition-colors hover:bg-muted/50 cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <YoutubeLogo className="h-[1.125rem] w-[1.125rem]" />
                    <span className="text-[15px] font-medium text-secondary-foreground leading-none">
                      YouTube
                    </span>
                  </div>
                  <Checkbox
                    checked={selectedPlatforms.has("youtube")}
                    className="pointer-events-none"
                  />
                </div>

                {/* Twitter X */}
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => onPlatformToggle("x")}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onPlatformToggle("x");
                    }
                  }}
                  className="flex items-center justify-between p-3 rounded-xl border border-border transition-colors hover:bg-muted/50 cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <XLogo className="h-[1.125rem] w-[1.125rem]" />
                    <span className="text-[15px] font-medium text-secondary-foreground leading-none">
                      Twitter X
                    </span>
                  </div>
                  <Checkbox
                    checked={selectedPlatforms.has("x")}
                    className="pointer-events-none"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={onCancel}
            className="flex-1 h-11 rounded-xl bg-white dark:bg-accent border-border text-primary font-semibold text-sm cursor-pointer"
          >
            Cancel
          </Button>
          <Button
            onClick={onAnalyze}
            className="flex-1 h-11 rounded-xl gap-2 bg-gradient-to-r from-info/80 to-primary dark:from-info dark:to-sky-400 font-semibold text-sm text-white cursor-pointer"
          >
            <Sparkles className="h-[0.90625rem] w-4" />
            Analyze Schedule
          </Button>
        </div>
      </div>
    </>
  );
}
