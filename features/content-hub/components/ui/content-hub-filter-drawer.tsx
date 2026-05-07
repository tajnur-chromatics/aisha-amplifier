"use client";

import { Loader2, Unlink } from "lucide-react";

import FacebookLogo from "@/assets/logos/facebook";
import InstagramLogo from "@/assets/logos/instagram";
import TikTokLogo from "@/assets/logos/tiktok";
import XLogo from "@/assets/logos/x";
import YoutubeLogo from "@/assets/logos/youtube";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useBrandContext } from "@/context/brand-context";
import { useConnectedPages } from "@/features/brand/hooks/use-connected-pages";
import { PlatformType } from "@/features/content-hub/types/content-hub-analytics.types";
import {
  ContentHubFilterState,
  DATE_RANGE_OPTIONS,
  DateFilterOption,
  initialContentHubFilterState,
  SENTIMENT_OPTIONS,
} from "@/features/content-hub/types/content-hub-filter.types";
import { cn } from "@/lib/utils";

interface ContentHubFilterDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  filters: ContentHubFilterState;
  onFiltersChange: (filters: ContentHubFilterState) => void;
  onApplyFilters: () => void;
  onResetFilters: () => void;
}

// Platform configuration
const PLATFORMS = [
  { value: PlatformType.Facebook, label: "Facebook", Logo: FacebookLogo, disabled: false },
  { value: PlatformType.Instagram, label: "Instagram", Logo: InstagramLogo, disabled: false },
  { value: PlatformType.TikTok, label: "TikTok", Logo: TikTokLogo, disabled: true },
  { value: -1, label: "X", Logo: XLogo, disabled: true },
  { value: -2, label: "YouTube", Logo: YoutubeLogo, disabled: true },
];

// Content type options (All is implicit when empty)
const CONTENT_TYPES = [
  { value: "image", label: "Image" },
  { value: "reel", label: "Reels" },
];

export function ContentHubFilterDrawer({
  open,
  onOpenChange,
  filters,
  onFiltersChange,
  onApplyFilters,
  onResetFilters,
}: ContentHubFilterDrawerProps) {
  // Fetch connected pages for the current brand
  const { selectedBrand } = useBrandContext();
  const { data: socialTokens, isLoading: isLoadingPages } = useConnectedPages(selectedBrand?.brandId);
  const connectedPages = socialTokens?.flatMap((token) => token.connectedPages ?? []);

  // Check if Facebook or Instagram is selected (to show profiles filter)
  const showProfilesFilter =
    filters.platforms.includes(PlatformType.Facebook) || filters.platforms.includes(PlatformType.Instagram);

  // Get available profiles based on selected platforms
  const availableProfiles = (connectedPages || [])
    .filter((page) => page.isConnected && page.isActive)
    .flatMap((page) => {
      const profiles: { id: number; name: string; platform: "Facebook" | "Instagram" }[] = [];

      // Add Facebook page if not an Instagram-direct account
      if (
        page.loginMethod !== "instagram" &&
        (filters.platforms.length === 0 || filters.platforms.includes(PlatformType.Facebook))
      ) {
        profiles.push({
          id: page.userPageTokenId,
          name: page.pageName,
          platform: "Facebook",
        });
      }

      // Add Instagram account if Instagram is selected and account exists
      if (
        page.instagramUserId &&
        page.instagramUsername &&
        (filters.platforms.length === 0 || filters.platforms.includes(PlatformType.Instagram))
      ) {
        profiles.push({
          id: page.userPageTokenId,
          name: `@${page.instagramUsername}`,
          platform: "Instagram",
        });
      }

      return profiles;
    });

  // Get connection status for platforms
  const connectionStatus = {
    [PlatformType.Facebook]:
      connectedPages?.some((p) => p.isConnected && p.isActive && p.loginMethod !== "instagram") ?? false,
    [PlatformType.Instagram]: connectedPages?.some((p) => p.isConnected && p.isActive && p.instagramUserId) ?? false,
    [PlatformType.TikTok]: false, // TikTok not supported yet
  };

  // Toggle platform selection
  const togglePlatform = (platform: number) => {
    const newPlatforms = filters.platforms.includes(platform)
      ? filters.platforms.filter((p) => p !== platform)
      : [...filters.platforms, platform];
    // Clear selected profiles when platforms change
    onFiltersChange({ ...filters, platforms: newPlatforms, userPageTokenIds: [] });
  };

  // Toggle sentiment selection
  const toggleSentiment = (sentiment: string) => {
    const newSentiments = filters.sentiments.includes(sentiment)
      ? filters.sentiments.filter((s) => s !== sentiment)
      : [...filters.sentiments, sentiment];
    onFiltersChange({ ...filters, sentiments: newSentiments });
  };

  // Toggle profile selection (multi-select)
  const toggleProfile = (profileId: number, checked: boolean) => {
    const newProfiles = checked
      ? [...filters.userPageTokenIds, profileId]
      : filters.userPageTokenIds.filter((id) => id !== profileId);
    onFiltersChange({ ...filters, userPageTokenIds: newProfiles });
  };

  // Toggle content type selection
  const toggleContentType = (type: string) => {
    const newTypes = filters.contentTypes.includes(type)
      ? filters.contentTypes.filter((t) => t !== type)
      : [...filters.contentTypes, type];
    onFiltersChange({ ...filters, contentTypes: newTypes });
  };

  // Handle reset
  const handleReset = () => {
    onFiltersChange(initialContentHubFilterState);
    onResetFilters();
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-auto h-full overflow-y-auto bg-[#FFFFFFA6] dark:bg-gray-950/90 backdrop-blur-[230px] px-4">
        <SheetHeader className="mb-6 px-0">
          <SheetTitle>Filters</SheetTitle>
        </SheetHeader>

        <div className="space-y-6 px-0">
          {/* Platform */}
          <div className="space-y-3">
            <h3 className="text-sm font-medium leading-none tracking-[-0.011em]">Platform</h3>
            <div className="flex flex-wrap gap-[15px]">
              {PLATFORMS.map(({ value, label, Logo, disabled }) => {
                const isConnected = !disabled && connectionStatus[value as PlatformType];
                const showUnlinked = !disabled && !isConnected && !isLoadingPages;

                return (
                  <div key={label} className="relative">
                    <button
                      onClick={() => !disabled && togglePlatform(value)}
                      disabled={disabled}
                      className={cn(
                        "relative w-12 h-12 p-3 rounded-full bg-white/35 shadow-[0px_0.67px_1.33px_0px_rgba(0,0,0,0.1)] transition-all",
                        disabled ? "opacity-50 cursor-not-allowed" : "hover:scale-105",
                        showUnlinked && "opacity-60",
                      )}
                    >
                      <Logo className="w-full h-full" />
                      {filters.platforms.includes(value) && !disabled && (
                        <div className="absolute top-[29px] left-[29px] w-[19px] h-[19px] rounded-full bg-white/[0.55] border-[1.25px] border-[#1877F2] shadow-[0px_0.28px_0.56px_0px_rgba(0,0,0,0.1)] backdrop-blur-sm flex items-center justify-center">
                          <span className="text-[#1877F2] text-[10px] font-bold leading-none">+</span>
                        </div>
                      )}
                      {showUnlinked && (
                        <div className="absolute top-[29px] left-[29px] w-[19px] h-[19px] rounded-full bg-red-100 border-[1.25px] border-red-400 shadow-[0px_0.28px_0.56px_0px_rgba(0,0,0,0.1)] flex items-center justify-center">
                          <Unlink className="h-2.5 w-2.5 text-red-500" />
                        </div>
                      )}
                    </button>
                    {disabled && (
                      <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 text-[10px] text-muted-foreground whitespace-nowrap">
                        Soon
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Profiles - Only show when Facebook or Instagram is selected */}
          {showProfilesFilter && (
            <div className="space-y-3">
              <h3 className="text-sm font-medium leading-none tracking-[-0.011em]">Profiles</h3>
              {isLoadingPages ? (
                <div className="flex items-center gap-2 p-2 text-sm text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Loading profiles...</span>
                </div>
              ) : availableProfiles.length === 0 ? (
                <div className="p-2 text-sm text-muted-foreground">No connected profiles found</div>
              ) : (
                <div className="space-y-2">
                  {availableProfiles.map((profile) => (
                    <div
                      key={`${profile.platform}-${profile.id}`}
                      className="flex items-center gap-2 p-2 rounded-lg bg-white/20 dark:bg-white/8"
                    >
                      <Checkbox
                        id={`profile-${profile.platform}-${profile.id}`}
                        checked={filters.userPageTokenIds.includes(profile.id)}
                        onCheckedChange={(checked) => toggleProfile(profile.id, checked === true)}
                        className="size-4 rounded-lg border-[1.25px] border-[#1F263E59] dark:border-[#1F263E59]"
                      />
                      <label
                        htmlFor={`profile-${profile.platform}-${profile.id}`}
                        className="flex items-center gap-2 text-xs font-normal leading-[100%] tracking-[-0.011em] text-[#252528] dark:text-gray-100 cursor-pointer"
                      >
                        {profile.platform === "Facebook" && <FacebookLogo className="h-3 w-3" />}
                        {profile.platform === "Instagram" && <InstagramLogo className="h-3 w-3" />}
                        <span>{profile.name}</span>
                      </label>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Sentiment */}
          <div className="space-y-3">
            <h3 className="text-sm font-medium leading-none tracking-[-0.011em]">Sentiment</h3>
            <div className="grid grid-cols-2 gap-2">
              {SENTIMENT_OPTIONS.map(({ value, label, emoji }) => (
                <button
                  key={value}
                  onClick={() => toggleSentiment(value)}
                  className={cn(
                    "flex items-center gap-1.5 p-2 rounded-lg border-[0.75px] transition-all",
                    "bg-white/20 dark:bg-white/8 border-[#AFB7CD] dark:border-[#AFB7CD]/60",
                    filters.sentiments.includes(value) &&
                      "border-primary dark:border-primary bg-primary/10 dark:bg-primary/20 font-medium",
                  )}
                >
                  <span className="text-base leading-4">{emoji}</span>
                  <span className="text-xs leading-3">{label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Content Type */}
          <div className="space-y-3">
            <h3 className="text-sm font-medium leading-none tracking-[-0.011em]">Content Type</h3>
            <div className="flex flex-wrap gap-2">
              {/* All button - selected when contentTypes is empty */}
              <button
                onClick={() => onFiltersChange({ ...filters, contentTypes: [] })}
                className={cn(
                  "px-3 py-2 rounded-[20px] border-[0.75px] text-xs leading-3 transition-all",
                  "bg-white/20 dark:bg-white/8 border-[#AFB7CD] dark:border-[#AFB7CD]/60",
                  filters.contentTypes.length === 0 &&
                    "border-primary dark:border-primary bg-primary/10 dark:bg-primary/20 font-medium",
                )}
              >
                All
              </button>
              {CONTENT_TYPES.map(({ value, label }) => (
                <button
                  key={value}
                  onClick={() => toggleContentType(value)}
                  className={cn(
                    "px-3 py-2 rounded-[20px] border-[0.75px] text-xs leading-3 transition-all",
                    "bg-white/20 dark:bg-white/8 border-[#AFB7CD] dark:border-[#AFB7CD]/60",
                    filters.contentTypes.includes(value) &&
                      "border-primary dark:border-primary bg-primary/10 dark:bg-primary/20 font-medium",
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Date Range */}
          <div className="space-y-3">
            <h3 className="text-sm font-medium leading-none tracking-[-0.011em]">Date Range</h3>
            <Select
              value={filters.dateRange}
              onValueChange={(value) => onFiltersChange({ ...filters, dateRange: value as DateFilterOption })}
            >
              <SelectTrigger className="w-full text-sm leading-5 py-2 px-2.5 rounded-lg bg-white/35 dark:bg-white/8 border-none shadow-[0px_0.67px_1.33px_0px_rgba(0,0,0,0.1)]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {DATE_RANGE_OPTIONS.map(({ value, label }) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="pt-6 pb-4 border-t mt-6">
          <div className="flex gap-3">
            <Button
              variant={"secondary"}
              onClick={handleReset}
              className="w-[110px] py-[9px] px-[22px] rounded-[99px]text-sm leading-[22px] font-medium border-none shadow-none opacity-[0.99]"
            >
              Reset All
            </Button>
            <Button onClick={onApplyFilters} className="flex-1 gap-2 bg-[#1F263E] hover:bg-[#1F263E]/90 text-white">
              Apply
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
