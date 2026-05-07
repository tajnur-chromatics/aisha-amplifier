"use client";

import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { format } from "date-fns";
import Image from "next/image";
import FacebookLogo from "@/assets/logos/facebook";
import InstagramLogo from "@/assets/logos/instagram";
import TikTokLogo from "@/assets/logos/tiktok";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import type { AishaScheduler } from "@/features/aisha-scheduler/types";
import {
  AishaContentType,
  getStatusBadgeClass,
  getStatusLabel,
  getThumbnailUrl,
  isDraggableStatus,
  normalizePlatform,
} from "@/features/aisha-scheduler/types";
import { PLATFORM_COLORS } from "@/features/calendar/types";
import { cn } from "@/lib/utils";
import { ensureUtcTimestamp } from "@/utils/date";

interface CalendarPostCardProps {
  post: AishaScheduler;
  isActive: boolean;
  isStacked?: boolean;
  onClick: () => void;
}

export function CalendarPostCard({ post, isActive, isStacked = false, onClick }: CalendarPostCardProps) {
  const statusLabel = getStatusLabel(post.status);
  const statusBadgeClass = getStatusBadgeClass(post.status);
  const canDrag = isDraggableStatus(post.status);

  // Draggable setup - only Draft and Scheduled posts can be rescheduled
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: post.bentoSchedulerId,
    disabled: !canDrag,
  });

  const style = {
    transform: CSS.Translate.toString(transform),
  };

  const scheduledDate = new Date(ensureUtcTimestamp(post.whenToPublish));
  const timeString = format(scheduledDate, "h:mma");

  // Platform-specific styling
  const platform = normalizePlatform(post.platform);
  const colors = PLATFORM_COLORS[platform] || PLATFORM_COLORS.instagram;

  // Get platform logo
  const PlatformLogo = {
    instagram: InstagramLogo,
    facebook: FacebookLogo,
    tiktok: TikTokLogo,
  }[platform];

  // Get account info from API response
  const accountName = post.platformSpecificName || "Account";
  const displayName = platform === "instagram" && !accountName.startsWith("@") ? `@${accountName}` : accountName;

  const accountInitial = accountName.charAt(0).toUpperCase() || platform.charAt(0).toUpperCase();

  // Get caption preview
  const caption = post.content.textContent || "";

  // Get thumbnail and check if content is a video/reel
  const thumbnail = getThumbnailUrl(post.content);
  const isVideo = post.content.contentType === AishaContentType.Video;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className={cn(
        "rounded-2xl bg-background dark:bg-accent overflow-hidden",
        "shadow-[0px_-2px_10px_0px_rgba(0,0,0,0.1)]",
        "transition-all duration-200",
        isDragging
          ? "opacity-50 shadow-xl scale-105 cursor-grabbing"
          : canDrag
            ? "cursor-pointer active:cursor-grabbing"
            : "cursor-pointer",
        isActive && "scale-[1.02] shadow-[0px_4px_20px_0px_rgba(0,0,0,0.15)]",
      )}
    >
      {/* Header: Avatar, Account Info, Time, Status */}
      <div
        className={cn(
          "px-2 py-2 xl:px-3 xl:py-2.5 border-b border-black/5 dark:border-border rounded-t-2xl",
          isStacked && "backdrop-blur-[37px] shadow-[0px_-2px_10px_0px_rgba(0,0,0,0.1)]",
        )}
      >
        {/* === Desktop (xl+): Horizontal layout matching Figma === */}
        <div className="hidden xl:flex items-center justify-between">
          <div className="flex items-center gap-1.5 min-w-0 flex-1">
            {/* Avatar */}
            <Avatar className="h-[30px] w-[30px] flex-shrink-0">
              <AvatarImage src={post.platformSpecificprofilePic ?? undefined} alt={accountName} />
              <AvatarFallback className={cn("text-xs text-white", colors.accent)}>{accountInitial}</AvatarFallback>
            </Avatar>
            {/* Account name + Platform */}
            <div className="flex flex-col gap-[5px] min-w-0 flex-1">
              <span className="text-[12px] font-medium leading-none truncate text-[#252528] dark:text-foreground">
                {displayName}
              </span>
              <div className="flex items-center gap-1">
                {PlatformLogo && <PlatformLogo className="w-2.5 h-2.5 flex-shrink-0" />}
                <span className="text-[10px] text-[#5b5a64] dark:text-muted-foreground leading-none capitalize">
                  {platform}
                </span>
              </div>
            </div>
          </div>
          {/* Time + Status */}
          <div className="flex flex-col items-end gap-[3px] flex-shrink-0">
            <span className="text-[12px] text-info font-medium leading-[1.2]">{timeString}</span>
            <Badge
              variant="outline"
              className={cn(
                "px-1.5 py-1 text-[10px] rounded-[20px] h-auto border-none backdrop-blur-[5px] whitespace-nowrap font-medium",
                statusBadgeClass,
              )}
            >
              {statusLabel}
            </Badge>
          </div>
        </div>

        {/* === Tablet and below (< xl): 3-row stacked layout === */}
        <div className="xl:hidden">
          {/* Row 1: Avatar + Time */}
          <div className="flex items-center justify-between gap-1">
            <Avatar className="h-6 w-6 flex-shrink-0">
              <AvatarImage src={post.platformSpecificprofilePic ?? undefined} alt={accountName} />
              <AvatarFallback className={cn("text-[10px] text-white", colors.accent)}>{accountInitial}</AvatarFallback>
            </Avatar>
            <span className="text-[10px] text-info font-medium leading-[1.2]">{timeString}</span>
          </div>

          {/* Row 2: Status badge */}
          <div className="flex items-center justify-end mt-1">
            <Badge
              variant="outline"
              className={cn(
                "px-1.5 py-0.5 text-[8px] rounded-[20px] h-auto border-none backdrop-blur-[5px] font-medium",
                statusBadgeClass,
              )}
            >
              {statusLabel}
            </Badge>
          </div>

          {/* Row 3: Account name */}
          <div className="mt-1">
            <span className="text-[10px] font-medium leading-none truncate block text-[#252528] dark:text-foreground">
              {displayName}
            </span>
          </div>
        </div>
      </div>

      {/* Caption preview - shows more lines if no thumbnail */}
      <div className="px-3 py-2">
        <p
          className="text-[12px] text-foreground leading-[1.3] overflow-hidden text-ellipsis"
          style={{
            display: "-webkit-box",
            WebkitLineClamp: thumbnail ? 2 : 9,
            WebkitBoxOrient: "vertical",
            minHeight: thumbnail ? undefined : "118px",
          }}
        >
          {caption || "No caption"}
        </p>
      </div>

      {/* Thumbnail - 150px, edge-to-edge, bottom corners follow card */}
      {thumbnail && (
        <div className="relative h-[150px] overflow-hidden bg-muted">
          {isVideo ? (
            <video src={thumbnail} muted playsInline preload="metadata" className="h-full w-full object-cover" />
          ) : (
            <Image
              src={thumbnail}
              alt="Post thumbnail"
              fill
              className="object-cover"
              sizes="(max-width: 278px) 100vw, 278px"
            />
          )}
        </div>
      )}
    </div>
  );
}
