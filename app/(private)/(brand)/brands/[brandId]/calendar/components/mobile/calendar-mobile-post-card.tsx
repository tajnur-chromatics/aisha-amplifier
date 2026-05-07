"use client";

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
  isAishaPublished,
  normalizePlatform,
} from "@/features/aisha-scheduler/types";
import { PLATFORM_COLORS } from "@/features/calendar/types";
import { cn } from "@/lib/utils";
import { ensureUtcTimestamp } from "@/utils/date";

interface CalendarMobilePostCardProps {
  post: AishaScheduler;
  onClick: () => void;
}

export function CalendarMobilePostCard({ post, onClick }: CalendarMobilePostCardProps) {
  const isPublished = isAishaPublished(post.status);
  const statusLabel = getStatusLabel(post.status);
  const statusClass = getStatusBadgeClass(post.status);

  const scheduledDate = new Date(ensureUtcTimestamp(post.whenToPublish));
  const timeString = format(scheduledDate, "h:mm a");

  const platform = normalizePlatform(post.platform);
  const colors = PLATFORM_COLORS[platform] || PLATFORM_COLORS.instagram;

  const PlatformLogo = {
    instagram: InstagramLogo,
    facebook: FacebookLogo,
    tiktok: TikTokLogo,
  }[platform];

  const accountName = post.platformSpecificName || "Account";
  const displayName = platform === "instagram" && !accountName.startsWith("@") ? `@${accountName}` : accountName;

  const accountInitial = accountName.charAt(0).toUpperCase() || platform.charAt(0).toUpperCase();

  const caption = post.content.textContent || "";
  const thumbnail = getThumbnailUrl(post.content);
  const isVideo = post.content.contentType === AishaContentType.Video;

  return (
    <div
      onClick={onClick}
      role="button"
      className="bg-background dark:bg-accent rounded-2xl border border-border overflow-hidden shadow-sm active:scale-[0.99] transition-transform cursor-pointer"
    >
      {/* Header: Avatar + Account info + Status + Time */}
      <div className="px-3.5 pt-3.5 pb-2.5 flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          {/* Avatar with platform badge */}
          <div className="relative shrink-0">
            <Avatar className="h-10 w-10">
              <AvatarImage src={post.platformSpecificprofilePic ?? undefined} alt={accountName} />
              <AvatarFallback className={cn("text-sm font-semibold text-white", colors.accent)}>
                {accountInitial}
              </AvatarFallback>
            </Avatar>
            {PlatformLogo && (
              <div className="absolute -bottom-0.5 -right-0.5 w-4.5 h-4.5 rounded-full bg-background dark:bg-accent flex items-center justify-center ring-1.5 ring-background dark:ring-accent">
                <PlatformLogo className="w-3 h-3" />
              </div>
            )}
          </div>
          {/* Name + Platform */}
          <div className="flex flex-col gap-0.5 min-w-0">
            <span className="text-sm font-semibold truncate text-foreground">{displayName}</span>
            <span className="text-xs text-muted-foreground capitalize">{platform}</span>
          </div>
        </div>
        {/* Right: Status + Time */}
        <div className="flex flex-col items-end gap-1 shrink-0">
          <Badge
            variant="outline"
            className={cn("px-2 py-0.5 text-[10px] font-medium rounded-md border-none", statusClass)}
          >
            {statusLabel}
          </Badge>
          <span className="text-xs font-medium text-muted-foreground">{timeString}</span>
        </div>
      </div>

      {/* Caption */}
      <div className="px-3.5 pb-2.5">
        <p
          className="text-sm text-foreground leading-relaxed"
          style={{
            display: "-webkit-box",
            WebkitLineClamp: thumbnail ? 3 : 6,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {caption || "No caption"}
        </p>
      </div>

      {/* Media thumbnail */}
      {thumbnail && (
        <div className="relative h-[200px] mx-3.5 mb-3 rounded-xl overflow-hidden bg-muted">
          {isVideo ? (
            <>
              <video src={thumbnail} muted playsInline preload="metadata" className="h-full w-full object-cover" />
              {/* Play indicator */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-10 h-10 rounded-full bg-black/50 flex items-center justify-center backdrop-blur-sm">
                  <svg className="w-4 h-4 text-white ml-0.5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </div>
              </div>
            </>
          ) : (
            <Image
              src={thumbnail}
              alt="Post media"
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 400px"
            />
          )}
        </div>
      )}

      {/* Footer actions */}
      <div className="px-3.5 pb-3 flex items-center justify-between border-t border-border/50 pt-2.5">
        <div className="flex items-center gap-3">
          {isPublished && post.platformLink && (
            <a
              href={post.platformLink}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="text-xs font-medium text-primary hover:text-primary/80"
            >
              View Post ↗
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
