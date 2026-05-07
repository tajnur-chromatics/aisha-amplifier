"use client";

import { format } from "date-fns";
import { FileText } from "lucide-react";
import Image from "next/image";
import FacebookLogo from "@/assets/logos/facebook";
import InstagramLogo from "@/assets/logos/instagram";
import TikTokLogo from "@/assets/logos/tiktok";
import { Badge } from "@/components/ui/badge";
import type { AishaScheduler } from "@/features/aisha-scheduler/types";
import {
  AishaContentType,
  getStatusBadgeClass,
  getStatusLabel,
  getThumbnailUrl,
  normalizePlatform,
} from "@/features/aisha-scheduler/types";
import { cn } from "@/lib/utils";
import { ensureUtcTimestamp } from "@/utils/date";

interface CalendarMobilePostItemProps {
  post: AishaScheduler;
  onClick: () => void;
}

export function CalendarMobilePostItem({ post, onClick }: CalendarMobilePostItemProps) {
  const statusLabel = getStatusLabel(post.status);
  const statusClass = getStatusBadgeClass(post.status);

  const scheduledDate = new Date(ensureUtcTimestamp(post.whenToPublish));
  const timeString = Number.isNaN(scheduledDate.getTime()) ? "--:--" : format(scheduledDate, "h:mm a");

  const platform = normalizePlatform(post.platform);

  const PlatformLogo = {
    instagram: InstagramLogo,
    facebook: FacebookLogo,
    tiktok: TikTokLogo,
  }[platform];

  const accountName = post.platformSpecificName || "Account";
  const displayName = platform === "instagram" && !accountName.startsWith("@") ? `@${accountName}` : accountName;

  const caption = post.content.textContent || "";
  const thumbnail = getThumbnailUrl(post.content);
  const isVideo = post.content.contentType === AishaContentType.Video;

  return (
    <div
      onClick={onClick}
      className="flex bg-background dark:bg-accent rounded-xl p-3 border border-border shadow-sm active:scale-[0.99] transition-transform cursor-pointer"
    >
      {/* Thumbnail */}
      <div className="w-16 h-16 rounded-lg bg-muted shrink-0 overflow-hidden relative mr-3">
        {thumbnail ? (
          <>
            {isVideo ? (
              <video src={thumbnail} muted playsInline preload="metadata" className="w-full h-full object-cover" />
            ) : (
              <Image src={thumbnail} alt="Post thumbnail" fill className="object-cover" sizes="64px" />
            )}
          </>
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <FileText className="w-5 h-5 text-muted-foreground" />
          </div>
        )}
        {/* Platform badge on thumbnail */}
        {PlatformLogo && (
          <div className="absolute bottom-1 right-1 w-5 h-5 rounded-full bg-background dark:bg-accent flex items-center justify-center shadow-sm">
            <PlatformLogo className="w-2.5 h-2.5" />
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col justify-center min-w-0">
        <div className="flex justify-between items-center mb-1">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="text-xs font-bold text-foreground truncate">{displayName}</span>
            <Badge
              variant="outline"
              className={cn("px-1.5 py-0.5 text-[10px] font-medium rounded border-none shrink-0", statusClass)}
            >
              {statusLabel}
            </Badge>
          </div>
          <span className="text-xs font-semibold text-foreground shrink-0 ml-2">{timeString}</span>
        </div>
        <p
          className="text-xs text-muted-foreground leading-relaxed"
          style={{
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {caption || "No caption"}
        </p>
      </div>
    </div>
  );
}
