"use client";

import { Loader2 } from "lucide-react";
import Image from "next/image";
import FacebookLogo from "@/assets/logos/facebook";
import InstagramLogo from "@/assets/logos/instagram";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { usePageSelector } from "../context/page-selector-context";

interface PageContextBadgeProps {
  userPageTokenId: number | null;
}

/**
 * Displays the page context associated with a conversation.
 * This is a compact read-only badge that shows the page profile picture.
 * Hover to see the full page name.
 */
export default function PageContextBadge({ userPageTokenId }: PageContextBadgeProps) {
  const { pages, isLoading } = usePageSelector();

  // Find the page matching the conversation's userPageTokenId
  const contextPage = pages.find((p) => p.userPageTokenId === userPageTokenId);

  if (isLoading) {
    return (
      <div className="flex items-center text-muted-foreground">
        <Loader2 className="w-3 h-3 animate-spin" />
      </div>
    );
  }

  // Don't show anything if no page context exists
  if (!userPageTokenId || !contextPage) {
    return null;
  }

  const isInstagramDirect = contextPage.loginMethod === "instagram";
  const profileImageUrl = isInstagramDirect
    ? contextPage.instagramProfilePicUrl
    : (contextPage.pageProfilePicUrl ?? `https://graph.facebook.com/${contextPage.pageId}/picture?type=small`);

  const hasBothPlatforms = !!contextPage.instagramUserId;

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div className="flex items-center gap-1.5 px-1.5 py-1 rounded-full bg-muted/40 cursor-default select-none shrink-0 mr-1">
            {/* Page profile image with conditional overlay */}
            <div className="relative">
              {profileImageUrl ? (
                <Image
                  src={profileImageUrl}
                  alt={contextPage.pageName}
                  width={20}
                  height={20}
                  className="rounded-full"
                  unoptimized
                />
              ) : (
                <div className="w-5 h-5 rounded-full bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center">
                  <InstagramLogo className="w-3 h-3 text-white" />
                </div>
              )}
              {/* Platform logo overlay */}
              {!isInstagramDirect && !hasBothPlatforms && (
                <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-white dark:bg-gray-900 flex items-center justify-center">
                  <FacebookLogo className="w-2.5 h-2.5" />
                </div>
              )}
            </div>

            {/* Platform icons - only when both platforms exist */}
            {hasBothPlatforms && (
              <div className="flex items-center gap-0.5">
                <FacebookLogo className="w-3 h-3 opacity-60" />
                <InstagramLogo className="w-3 h-3 opacity-60" />
              </div>
            )}
          </div>
        </TooltipTrigger>
        <TooltipContent side="top" className="text-xs">
          <p>
            Context: <span className="font-medium">{contextPage.pageName}</span>
          </p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
