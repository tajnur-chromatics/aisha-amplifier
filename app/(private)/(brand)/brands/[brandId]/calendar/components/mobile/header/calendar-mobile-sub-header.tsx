"use client";

import { useEffect, useMemo } from "react";
import { AllBrandsPlatformFilter } from "@/app/(private)/(brand)/brands/[brandId]/calendar/components/calendar-sub-header";
import { POST_TYPES, PostTypeFilter } from "@/app/(private)/(brand)/brands/[brandId]/calendar/types";
import FacebookLogo from "@/assets/logos/facebook";
import InstagramLogo from "@/assets/logos/instagram";
import TikTokLogo from "@/assets/logos/tiktok";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useConnectedPages } from "@/features/social-connections/facebook/hooks/use-connected-pages";
import { useTikTokConnectionStatus } from "@/features/social-connections/tiktok/hooks/use-tiktok-connection-status";
import { getAccountAvatarUrl } from "@/utils/social";

interface CalendarMobileSubHeaderProps {
  selectedPlatform: AllBrandsPlatformFilter;
  onPlatformChange: (platform: AllBrandsPlatformFilter) => void;
  selectedPageId?: string;
  onPageChange: (pageId: string | undefined) => void;
  selectedPostType: PostTypeFilter;
  onPostTypeChange: (postType: PostTypeFilter) => void;
}

interface PageOption {
  id: string;
  name: string;
  platform: "facebook" | "instagram" | "tiktok";
  userPageTokenId?: number;
  tiktokTokenId?: number;
  pageId?: string;
  loginMethod?: "facebook" | "meta" | "instagram" | "tiktok";
}

export function CalendarMobileSubHeader({
  selectedPlatform,
  onPlatformChange,
  selectedPageId,
  onPageChange,
  selectedPostType,
  onPostTypeChange,
}: CalendarMobileSubHeaderProps) {
  const { data: allPages } = useConnectedPages();
  const { data: tiktokStatus } = useTikTokConnectionStatus();

  const pageOptions = useMemo(() => {
    const options: PageOption[] = [];

    if (allPages) {
      allPages.forEach((page) => {
        if (page.isConnected && page.isActive) {
          if (page.loginMethod !== "instagram") {
            options.push({
              id: `fb-${page.userPageTokenId}`,
              name: page.pageName,
              platform: "facebook",
              userPageTokenId: page.userPageTokenId,
              pageId: page.pageId,
              loginMethod: page.loginMethod,
            });
          }

          if (page.instagramUserId && page.instagramUsername) {
            options.push({
              id: `ig-${page.userPageTokenId}`,
              name: page.instagramUsername,
              platform: "instagram",
              userPageTokenId: page.userPageTokenId,
              pageId: page.pageId,
              loginMethod: page.loginMethod,
            });
          }
        }
      });

      if (tiktokStatus?.isConnected && tiktokStatus.userTikTokTokenId) {
        options.push({
          id: `tt-${tiktokStatus.userTikTokTokenId}`,
          name: tiktokStatus.displayName || "TikTok Account",
          platform: "tiktok",
          tiktokTokenId: tiktokStatus.userTikTokTokenId,
        });
      }
    }

    return options;
  }, [allPages, tiktokStatus]);

  const filteredPages = useMemo(() => {
    if (selectedPlatform === "all") return pageOptions;
    return pageOptions.filter((page) => page.platform === selectedPlatform);
  }, [pageOptions, selectedPlatform]);

  useEffect(() => {
    if (selectedPageId && !filteredPages.some((p) => p.id === selectedPageId)) {
      onPageChange(undefined);
    }
  }, [selectedPlatform, filteredPages, selectedPageId, onPageChange]);

  const handlePageChange = (value: string) => {
    if (value === "all") {
      onPageChange(undefined);
    } else {
      onPageChange(value);
    }
  };

  // Shared styles for the pill-shaped filter triggers
  const triggerClass =
    "h-9 px-3 rounded-full bg-white/40 dark:bg-muted/50 border border-border text-xs font-medium cursor-pointer gap-1 min-w-0 w-full shadow-none";

  const itemRowClass = "flex min-w-0 items-center gap-2";
  const itemTextClass = "min-w-0 truncate";

  return (
    <div className="bg-background dark:bg-card py-3 rounded-b-xl">
      <div className="px-4 grid grid-cols-3 gap-2.5">
        {/* Platform filter */}
        <Select value={selectedPlatform} onValueChange={(value) => onPlatformChange(value as AllBrandsPlatformFilter)}>
          <SelectTrigger className={` ${triggerClass}`}>
            <SelectValue placeholder="All Platforms" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Platforms</SelectItem>
            <SelectItem value="facebook">
              <div className={itemRowClass}>
                <FacebookLogo className="h-4 w-4" />
                <span className={itemTextClass}>Facebook</span>
              </div>
            </SelectItem>
            <SelectItem value="instagram">
              <div className={itemRowClass}>
                <InstagramLogo className="h-4 w-4" />
                <span className={itemTextClass}>Instagram</span>
              </div>
            </SelectItem>
            <SelectItem value="tiktok">
              <div className={itemRowClass}>
                <TikTokLogo className="h-4 w-4" />
                <span className={itemTextClass}>TikTok</span>
              </div>
            </SelectItem>
          </SelectContent>
        </Select>

        {/* Page filter */}
        <Select value={selectedPageId ?? "all"} onValueChange={handlePageChange}>
          <SelectTrigger className={triggerClass}>
            <SelectValue placeholder="All Pages" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Pages</SelectItem>
            {filteredPages.map((page) => (
              <SelectItem key={page.id} value={page.id}>
                <div className={itemRowClass}>
                  <div className="relative overflow-visible shrink-0">
                    <Avatar className="h-5 w-5">
                      {page.pageId && <AvatarImage src={getAccountAvatarUrl(page)} alt={page.name} />}
                      <AvatarFallback className="text-[10px] bg-primary/10 text-primary">
                        {page.name.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-background flex items-center justify-center">
                      {page.platform === "facebook" && <FacebookLogo className="h-2 w-2" />}
                      {page.platform === "instagram" && <InstagramLogo className="h-2 w-2" />}
                      {page.platform === "tiktok" && <TikTokLogo className="h-2 w-2" />}
                    </div>
                  </div>
                  <span className={itemTextClass}>{page.name}</span>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Post type filter */}
        <Select value={selectedPostType} onValueChange={(value) => onPostTypeChange(value as PostTypeFilter)}>
          <SelectTrigger className={triggerClass}>
            <SelectValue placeholder="All Types" />
          </SelectTrigger>
          <SelectContent>
            {POST_TYPES.map((type) => (
              <SelectItem key={type.id} value={type.id}>
                <span className={itemTextClass}>{type.label}</span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
