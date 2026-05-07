"use client";

import { useEffect, useMemo } from "react";
import FacebookLogo from "@/assets/logos/facebook";
import InstagramLogo from "@/assets/logos/instagram";
import TikTokLogo from "@/assets/logos/tiktok";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useBrandContext } from "@/context/brand-context";
import { useTikTokConnectionStatus } from "@/features/social-connections/tiktok/hooks/use-tiktok-connection-status";
import { getAccountAvatarUrl } from "@/utils/social";
import { useBrandConnectedPages } from "../hooks/use-brands";
import type { PostTypeFilter } from "../types";
import { POST_TYPES } from "../types";
import type { AllBrandsPlatformFilter } from "./calendar-sub-header";

interface AllBrandsSubHeaderProps {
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

export function AllBrandsSubHeader({
  selectedPlatform,
  onPlatformChange,
  selectedPageId,
  onPageChange,
  selectedPostType,
  onPostTypeChange,
}: AllBrandsSubHeaderProps) {
  const selectTriggerClass =
    "w-full xl:w-48 !h-11 rounded-xl bg-background dark:bg-accent border-border gap-4 font-medium text-sm px-3.5 cursor-pointer min-w-0 [&_[data-slot=select-value]]:!-my-2 [&_[data-slot=select-value]]:!py-2";

  const selectItemTextClass = "min-w-0 truncate";
  const selectItemRowClass = "flex min-w-0 items-center gap-2 overflow-visible";

  const { selectedBrand } = useBrandContext();
  const { data: brandPagesData } = useBrandConnectedPages(selectedBrand?.brandId);
  const { data: tiktokStatus } = useTikTokConnectionStatus();

  // Flatten brand social tokens into page options
  const pageOptions = useMemo(() => {
    const options: PageOption[] = [];

    if (brandPagesData) {
      brandPagesData.forEach((token) => {
        token.connectedPages.forEach((page) => {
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
      });

      // Add TikTok account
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
  }, [brandPagesData, tiktokStatus]);

  // Filter pages based on selected platform
  const filteredPages = useMemo(() => {
    if (selectedPlatform === "all") {
      return pageOptions;
    }
    return pageOptions.filter((page) => page.platform === selectedPlatform);
  }, [pageOptions, selectedPlatform]);

  // Reset page selection when platform changes and selected page is no longer valid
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

  return (
    <div className="bg-[#F6F6F6] dark:bg-card px-3 py-3.5">
      {/* Filters */}
      <div className="grid grid-cols-3 xl:flex xl:flex-wrap gap-2">
        {/* Platforms Filter */}
        <Select value={selectedPlatform} onValueChange={(value) => onPlatformChange(value as AllBrandsPlatformFilter)}>
          <SelectTrigger className={selectTriggerClass}>
            <SelectValue className="min-w-0 !overflow-visible !line-clamp-none" placeholder="Platforms" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Platforms</SelectItem>
            <SelectItem value="facebook">
              <div className={selectItemRowClass}>
                <FacebookLogo className="h-4 w-4" />
                <span className={selectItemTextClass}>Facebook</span>
              </div>
            </SelectItem>
            <SelectItem value="instagram">
              <div className={selectItemRowClass}>
                <InstagramLogo className="h-4 w-4" />
                <span className={selectItemTextClass}>Instagram</span>
              </div>
            </SelectItem>
            <SelectItem value="tiktok">
              <div className={selectItemRowClass}>
                <TikTokLogo className="h-4 w-4" />
                <span className={selectItemTextClass}>TikTok</span>
              </div>
            </SelectItem>
          </SelectContent>
        </Select>

        {/* Specific Page Filter */}
        <Select value={selectedPageId ?? "all"} onValueChange={handlePageChange}>
          <SelectTrigger className={selectTriggerClass}>
            <SelectValue className="min-w-0 !overflow-visible !line-clamp-none" placeholder="Specific Page" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Pages</SelectItem>
            {filteredPages.map((page) => (
              <SelectItem key={page.id} value={page.id}>
                <div className={selectItemRowClass}>
                  <div className="relative overflow-visible shrink-0">
                    <Avatar className="h-5 w-5">
                      {page.pageId && <AvatarImage src={getAccountAvatarUrl(page)} alt={page.name} />}
                      <AvatarFallback className="text-[10px] bg-primary/10 text-primary">
                        {page.name.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    {/* Platform badge */}
                    <div className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-background flex items-center justify-center">
                      {page.platform === "facebook" && <FacebookLogo className="h-2 w-2" />}
                      {page.platform === "instagram" && <InstagramLogo className="h-2 w-2" />}
                      {page.platform === "tiktok" && <TikTokLogo className="h-2 w-2" />}
                    </div>
                  </div>
                  <span className={selectItemTextClass}>{page.name}</span>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Type Filter */}
        <Select value={selectedPostType} onValueChange={(value) => onPostTypeChange(value as PostTypeFilter)}>
          <SelectTrigger className={selectTriggerClass}>
            <SelectValue className="min-w-0 !overflow-visible !line-clamp-none" placeholder="Type" />
          </SelectTrigger>
          <SelectContent>
            {POST_TYPES.map((type) => (
              <SelectItem key={type.id} value={type.id}>
                <span className={selectItemTextClass}>{type.label}</span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
