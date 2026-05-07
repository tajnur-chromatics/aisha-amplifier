"use client";

import { format } from "date-fns";
import { Calendar, View } from "lucide-react";
import Image from "next/image";
import { memo, useEffect, useState } from "react";
import brokenImagePlaceholder from "@/assets/images/broken-image.jpeg";
import FacebookLogo from "@/assets/logos/facebook";
import InstagramLogo from "@/assets/logos/instagram";
import TikTokLogo from "@/assets/logos/tiktok";
import { HoverVideo } from "@/components/hover-video";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { AishaScheduler } from "@/features/aisha-scheduler/types";
import { AishaContentType, AishaSchedulerStatus } from "@/features/aisha-scheduler/types";
import { PLATFORM_COLORS } from "@/features/calendar/types";
import { cn } from "@/lib/utils";
import { ensureUtcTimestamp } from "@/utils/date";

interface ContentStudioCardProps {
  post: AishaScheduler;
  onClick?: (post: AishaScheduler) => void;
  hideErrorBorder?: boolean;
}

const PLATFORM_LOGOS: Record<string, React.ComponentType<{ className?: string }>> = {
  instagram: InstagramLogo,
  facebook: FacebookLogo,
  tiktok: TikTokLogo,
};

const STATUS_LABELS: Record<AishaSchedulerStatus, string> = {
  [AishaSchedulerStatus.Draft]: "Draft",
  [AishaSchedulerStatus.Scheduled]: "Scheduled",
  [AishaSchedulerStatus.Published]: "Published",
  [AishaSchedulerStatus.Blocked]: "Blocked",
  [AishaSchedulerStatus.Failed]: "Failed",
};

const CONTENT_TYPE_LABELS: Record<AishaContentType, string> = {
  [AishaContentType.Text]: "Post",
  [AishaContentType.Image]: "Image",
  [AishaContentType.Video]: "Reel",
};

export const ContentStudioCard = memo(function ContentStudioCard({
  post,
  onClick,
  hideErrorBorder,
}: ContentStudioCardProps) {
  const scheduledDate = new Date(ensureUtcTimestamp(post.whenToPublish));
  const dateString = format(scheduledDate, "MMM d, yyyy 'at' h:mm a");

  // Platform-specific styling
  const platform = post.platform.toLowerCase();
  const colors = PLATFORM_COLORS[platform as keyof typeof PLATFORM_COLORS] || PLATFORM_COLORS.instagram;
  const PlatformLogo = PLATFORM_LOGOS[platform];

  // Account info
  const accountName = post.platformSpecificName || "Account";
  const displayName = platform === "instagram" && !accountName.startsWith("@") ? `@${accountName}` : accountName;
  const accountInitial = accountName.charAt(0).toUpperCase() || platform.charAt(0).toUpperCase();

  // Caption
  const caption = post.content.textContent || "";

  // Media - show when mediaUrl is present
  const mediaUrl = post.content.mediaUrl || null;
  const isVideo = post.content.contentType === AishaContentType.Video;

  // Content type label
  const contentTypeLabel = CONTENT_TYPE_LABELS[post.content.contentType] || "Post";

  // Status
  const isPublished = post.status === AishaSchedulerStatus.Published;
  const isBlockedOrFailed = post.status === AishaSchedulerStatus.Blocked || post.status === AishaSchedulerStatus.Failed;
  const statusLabel = STATUS_LABELS[post.status] || "Unknown";

  const hasError = isBlockedOrFailed && !!post?.error && !hideErrorBorder;
  const [isMediaLoaded, setIsMediaLoaded] = useState(false);
  const [isMediaError, setIsMediaError] = useState(false);

  useEffect(() => {
    setIsMediaLoaded(false);
    setIsMediaError(false);
  }, [mediaUrl]);

  return (
    // <div
    //   className={cn(
    //     // "rounded-2xl",
    //     // hasError && "gradient-border-animated-error",
    //   )}
    // >
    <div
      className={cn(
        "rounded-2xl bg-white dark:bg-accent overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.08),0_1px_2px_rgba(0,0,0,0.06)] hover:shadow-[0_4px_12px_rgba(0,0,0,0.1)] transition-shadow duration-200 cursor-pointer border border-gray-100 dark:border-transparent",
        hasError && "border border-red-400 shadow-[0_0_5px_red]",
        // hasError ? "!bg-white dark:!bg-accent" : "bg-white dark:bg-accent",
      )}
      onClick={() => onClick?.(post)}
    >
      {/* Media Preview */}
      {mediaUrl && (
        <div className="relative bg-muted/50">
          {!isMediaLoaded && !isMediaError && (
            <Skeleton
              className="absolute inset-0 h-full w-full rounded-none z-10"
              data-testid="media-loading-skeleton"
            />
          )}
          {isVideo ? (
            isMediaError ? (
              <Image
                src={brokenImagePlaceholder}
                alt="Media unavailable"
                width={600}
                height={600}
                className="w-full max-h-[350px] object-contain"
                data-testid="media-broken-placeholder"
              />
            ) : (
              <HoverVideo
                src={`${mediaUrl}#t=0.1`}
                preload="auto"
                blurredBackground
                videoClassName={cn(
                  "relative w-full max-h-[350px] object-contain transition-opacity",
                  isMediaLoaded ? "opacity-100" : "opacity-0",
                )}
                onLoadedData={() => setIsMediaLoaded(true)}
                onError={() => setIsMediaError(true)}
              />
            )
          ) : (
            <div className="relative overflow-hidden">
              {/* Blurred background */}
              {!isMediaError && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={mediaUrl}
                  alt=""
                  role="presentation"
                  className="absolute inset-0 w-full h-full object-cover blur-2xl scale-110 opacity-60"
                />
              )}
              <Image
                src={isMediaError ? brokenImagePlaceholder : mediaUrl}
                alt={isMediaError ? "Media unavailable" : "Post preview"}
                width={600}
                height={600}
                unoptimized={!isMediaError}
                className={cn(
                  "relative w-full max-h-[350px] object-contain transition-opacity",
                  isMediaLoaded ? "opacity-100" : "opacity-0",
                )}
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                onLoad={() => setIsMediaLoaded(true)}
                onError={() => setIsMediaError(true)}
              />
            </div>
          )}
        </div>
      )}

      {/* Info Section */}
      <div className="flex gap-3 p-4">
        {/* Left column: avatar, name, date, caption, tags */}
        <div className="flex-1 min-w-0 flex flex-col gap-3">
          {/* Avatar, Name, Date Row */}
          <div className="flex items-center gap-2">
            {/* Avatar with Platform Badge */}
            <div className="relative h-10 w-10 shrink-0">
              <Avatar className="h-10 w-10">
                <AvatarImage src={post.platformSpecificprofilePic ?? undefined} alt={accountName} />
                <AvatarFallback className={cn("text-xs text-white", colors.accent)}>{accountInitial}</AvatarFallback>
              </Avatar>
              {/* Platform badge overlay */}
              <div className="absolute -bottom-0.5 -right-0.5 h-4 w-4 rounded-full bg-background dark:bg-accent flex items-center justify-center shadow-sm">
                {PlatformLogo && <PlatformLogo className="h-2.5 w-2.5" />}
              </div>
            </div>

            {/* Name and Date */}
            <div className="flex-1 min-w-0 space-y-2">
              <h3 className="text-base font-semibold text-[#20263a] dark:text-white/80 truncate leading-none">
                {displayName}
              </h3>
              <p className="text-xs font-medium text-muted-foreground tracking-[-0.24px]">{dateString}</p>
            </div>
          </div>

          {/* Caption Preview */}
          <p
            className="text-[14px] font-medium text-[#4e566d] dark:text-muted-foreground leading-[140%] overflow-hidden text-ellipsis"
            style={{
              display: "-webkit-box",
              WebkitLineClamp: mediaUrl ? 2 : 8,
              WebkitBoxOrient: "vertical",
            }}
          >
            {caption || "No caption"}
          </p>

          {/* Status + Content Type Tags */}
          <div className="flex items-center gap-2 flex-wrap">
            <Badge
              variant="outline"
              className={cn(
                "px-2.5 py-1.5 text-xs rounded-full h-auto font-semibold inline-flex items-center gap-1.5 border",
                isPublished
                  ? "text-success border-success bg-success/10"
                  : isBlockedOrFailed
                    ? "text-red-600 border-red-600 bg-red-500/10"
                    : "text-[#155dfc] border-[#155dfc] bg-blue-500/10",
              )}
            >
              <Calendar className="h-3.5 w-3.5" />
              {statusLabel}
            </Badge>
            <span className="inline-flex bg-[#f3f4f6] dark:bg-muted rounded-full px-3 py-1.5 text-xs font-semibold text-red-500">
              {contentTypeLabel}
            </span>
          </div>
        </div>

        {/* Right column: More Menu */}
        <div className="shrink-0 pt-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9 rounded-full bg-[#f3f4f6] dark:bg-muted text-muted-foreground hover:text-foreground hover:bg-gray-200 dark:hover:bg-muted/80"
            title="View details"
          >
            <View className="h-4 w-4 cursor-pointer" />
          </Button>
        </div>
      </div>
    </div>
    // </div>
  );
});
