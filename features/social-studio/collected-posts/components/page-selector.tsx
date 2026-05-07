"use client";

import { LucideIcon } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { ConnectedPage } from "@/features/social-connections/facebook/types";
import { getAccountAvatarUrl } from "@/utils/social";

interface PageSelectorProps {
  connectedPages: ConnectedPage[] | undefined;
  selectedPageId: number | null;
  onPageChange: (pageId: number, userSocialTokenId?: number) => void;
  isLoading?: boolean;
  label?: string;
  icon?: LucideIcon;
  showProfilePhoto?: boolean;
  platform?: "facebook" | "instagram" | "tiktok";
}

// Helper to get display name based on platform or loginMethod
const getDisplayName = (page: ConnectedPage, platform?: "facebook" | "instagram" | "tiktok") => {
  if ((platform === "instagram" || page.loginMethod === "instagram") && page.instagramUsername) {
    return `@${page.instagramUsername}`;
  }
  return page.pageName;
};

// Helper to get fallback initial
const getFallbackInitial = (page: ConnectedPage, platform?: "facebook" | "instagram" | "tiktok") => {
  if ((platform === "instagram" || page.loginMethod === "instagram") && page.instagramUsername) {
    return page.instagramUsername.charAt(0).toUpperCase();
  }
  return page.pageName.charAt(0).toUpperCase();
};

export default function PageSelector({
  connectedPages,
  selectedPageId,
  onPageChange,
  isLoading = false,
  label = "Select Page",
  icon: Icon,
  showProfilePhoto = false,
  platform,
}: PageSelectorProps) {
  // Filter pages based on platform (hide Instagram-only accounts when on Facebook, hide non-IG pages on Instagram)
  const displayPages =
    platform === "instagram"
      ? connectedPages?.filter((p) => p.instagramUserId)
      : platform === "facebook"
        ? connectedPages?.filter((p) => p.loginMethod !== "instagram" && p.loginMethod !== "tiktok")
        : platform === "tiktok"
          ? connectedPages?.filter((p) => p.loginMethod === "tiktok")
          : connectedPages;

  if (isLoading) {
    return (
      <div className="flex items-center gap-3">
        {showProfilePhoto ? (
          <Skeleton className="h-8 w-8 rounded-full" />
        ) : Icon ? (
          <Icon className="w-4 h-4 text-muted-foreground" />
        ) : (
          <span className="text-sm text-muted-foreground hidden sm:inline">{label}:</span>
        )}
        <Skeleton className="h-11 w-[200px] rounded-full" />
      </div>
    );
  }

  if (!displayPages || displayPages.length === 0) {
    return null;
  }

  const selectedPage = displayPages.find((page) => page.userPageTokenId === selectedPageId);

  // Secondary button style classes (matching button variant)
  const secondaryTriggerClasses = showProfilePhoto
    ? "!h-11 px-4 glossy py-2 gap-3 rounded-full bg-white/35 text-secondary-foreground cursor-pointer hover:bg-white/60 dark:hover:bg-black/50 hover:scale-103 backdrop-blur-lg border-t border-l border-white/30 border-r border-b border-white/10 dark:bg-white/5 dark:border-t dark:border-l dark:border-white/20 dark:border-r dark:border-b dark:border-white/5 transition-all"
    : "w-[200px] sm:w-[250px]";

  return (
    <div className="flex items-center gap-3">
      {!showProfilePhoto && Icon && label ? (
        <Icon className="w-4 h-4 text-muted-foreground" />
      ) : !showProfilePhoto && label ? (
        <span className="text-sm text-muted-foreground hidden sm:inline">{label}:</span>
      ) : null}
      <Select
        value={selectedPageId?.toString() || ""}
        onValueChange={(value) => {
          const pageId = parseInt(value, 10);
          const page = displayPages?.find((p) => p.userPageTokenId === pageId);
          onPageChange(pageId, page?.userSocialTokenId);
        }}
      >
        <SelectTrigger className={secondaryTriggerClasses}>
          {showProfilePhoto && selectedPage && (
            <Avatar className="h-5 w-5 shrink-0">
              <AvatarImage src={getAccountAvatarUrl(selectedPage)} alt={getDisplayName(selectedPage, platform)} />
              <AvatarFallback className="text-xs">{getFallbackInitial(selectedPage, platform)}</AvatarFallback>
            </Avatar>
          )}
          <SelectValue placeholder="Select a page">
            <span className="font-medium">
              {selectedPage ? getDisplayName(selectedPage, platform) : "Select a page"}
            </span>
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {displayPages.map((page) => (
            <SelectItem key={page.userPageTokenId} value={page.userPageTokenId.toString()}>
              <div className="flex items-center gap-3 cursor-pointer">
                <Avatar className="h-6 w-6">
                  <AvatarImage src={getAccountAvatarUrl(page)} alt={getDisplayName(page, platform)} />
                  <AvatarFallback className="text-xs">{getFallbackInitial(page, platform)}</AvatarFallback>
                </Avatar>
                <div className="flex flex-col">
                  <span className="font-medium">{getDisplayName(page, platform)}</span>
                  {platform !== "instagram" && page.loginMethod !== "instagram" && page.instagramUsername && (
                    <span className="text-xs text-muted-foreground">@{page.instagramUsername}</span>
                  )}
                </div>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
