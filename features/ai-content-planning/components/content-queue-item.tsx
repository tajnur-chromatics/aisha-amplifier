"use client";

import { Sparkles } from "lucide-react";
import type { SVGProps } from "react";
import FacebookLogo from "@/assets/logos/facebook";
import InstagramLogo from "@/assets/logos/instagram";
import TikTokLogo from "@/assets/logos/tiktok";
import { cn } from "@/lib/utils";
import type { ContentQueueItem as ContentQueueItemType } from "../types";

const PLATFORM_ICONS: Record<string, React.ComponentType<SVGProps<SVGSVGElement>>> = {
  facebook: FacebookLogo,
  instagram: InstagramLogo,
  tiktok: TikTokLogo,
};

const STATUS_STYLES = {
  ready: "bg-emerald-100 dark:bg-emerald-400/12 text-emerald-700 dark:text-emerald-400",
  review: "bg-amber-100 dark:bg-amber-400/10 text-amber-700 dark:text-amber-400",
  creating: "bg-red-100 dark:bg-red-500/15 text-red-600 dark:text-red-500 relative overflow-hidden",
} as const;

const STATUS_LABELS = {
  ready: "Scheduled",
  review: "In Review",
  creating: "Creating",
} as const;

interface ContentQueueItemProps {
  item: ContentQueueItemType;
}

export function ContentQueueItem({ item }: ContentQueueItemProps) {
  const platformKey = item.platform?.toLowerCase() ?? "";
  const PlatformIcon = PLATFORM_ICONS[platformKey];

  return (
    <div
      className="grid grid-cols-[auto_1fr_auto] items-center gap-4 px-5 py-3.5 border-b border-border last:border-b-0"
      data-testid={`queue-item-${item.id}`}
    >
      {/* Platform icon + time */}
      <div className="flex items-center gap-3 min-w-[80px]">
        {PlatformIcon ? (
          <PlatformIcon className="size-5 shrink-0" />
        ) : (
          <Sparkles className="size-5 shrink-0 text-muted-foreground" />
        )}
        <span
          className={cn(
            "text-sm font-semibold tabular-nums whitespace-nowrap",
            item.status === "creating" ? "text-muted-foreground/60" : "text-muted-foreground",
          )}
        >
          {item.status === "creating" ? "—" : item.time}
        </span>
      </div>

      {/* Content */}
      <div className="min-w-0">
        <div className="text-sm font-medium leading-snug mb-0.5 text-foreground line-clamp-2">{item.title}</div>
        <div className="text-xs text-muted-foreground">{item.meta}</div>
      </div>

      {/* Status */}
      <span
        className={cn(
          "text-[11px] font-semibold px-3.5 py-1.5 rounded-full whitespace-nowrap",
          STATUS_STYLES[item.status],
        )}
      >
        {STATUS_LABELS[item.status]}
        {item.status === "creating" && (
          <span className="absolute top-0 left-[-100%] w-full h-full bg-gradient-to-r from-transparent via-red-500/15 to-transparent animate-[shimmer_2s_infinite]" />
        )}
      </span>
    </div>
  );
}
