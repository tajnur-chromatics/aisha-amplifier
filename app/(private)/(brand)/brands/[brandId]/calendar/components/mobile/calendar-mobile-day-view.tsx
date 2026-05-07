"use client";

import FacebookLogo from "@/assets/logos/facebook";
import InstagramLogo from "@/assets/logos/instagram";
import TikTokLogo from "@/assets/logos/tiktok";
import type { AishaScheduler } from "@/features/aisha-scheduler/types";
import {
  AishaContentType,
  AishaSchedulerStatus,
  getPostTypeLabel,
  getThumbnailUrl,
  isAishaPublished,
  normalizePlatform,
} from "@/features/aisha-scheduler/types";
import { cn } from "@/lib/utils";
import { ensureUtcTimestamp } from "@/utils/date";
import { format, isSameDay } from "date-fns";
import { CalendarOff, FileText, Film } from "lucide-react";
import Image from "next/image";
import { useMemo } from "react";
import { CalendarMobileDayViewSkeleton } from "./skeletons/calendar-mobile-day-view-skeleton";

interface CalendarMobileDayViewProps {
  currentDate: Date;
  schedules: AishaScheduler[] | undefined;
  isLoading?: boolean;
  onPostClick: (post: AishaScheduler) => void;
}

type TimeOfDay = "morning" | "afternoon" | "evening";

interface TimeGroup {
  label: string;
  key: TimeOfDay;
  posts: AishaScheduler[];
}

function getTimeOfDay(hour: number): TimeOfDay {
  if (hour < 12) return "morning";
  if (hour < 17) return "afternoon";
  return "evening";
}

function getTimeOfDayLabel(key: TimeOfDay): string {
  switch (key) {
    case "morning":
      return "Morning";
    case "afternoon":
      return "Afternoon";
    case "evening":
      return "Evening";
  }
}

export function CalendarMobileDayView({
  currentDate,
  schedules,
  isLoading,
  onPostClick,
}: CalendarMobileDayViewProps) {
  // Filter and sort posts for current day
  const dayPosts = useMemo(() => {
    if (!schedules) return [];
    return schedules
      .filter((s) => {
        const postDate = new Date(ensureUtcTimestamp(s.whenToPublish));
        return isSameDay(postDate, currentDate);
      })
      .sort((a, b) => {
        const dateA = new Date(ensureUtcTimestamp(a.whenToPublish)).getTime();
        const dateB = new Date(ensureUtcTimestamp(b.whenToPublish)).getTime();
        return dateA - dateB;
      });
  }, [schedules, currentDate]);

  // Group by time of day
  const timeGroups = useMemo((): TimeGroup[] => {
    const groups: Record<TimeOfDay, AishaScheduler[]> = {
      morning: [],
      afternoon: [],
      evening: [],
    };

    dayPosts.forEach((post) => {
      const postDate = new Date(ensureUtcTimestamp(post.whenToPublish));
      const timeOfDay = getTimeOfDay(postDate.getHours());
      groups[timeOfDay].push(post);
    });

    return (["morning", "afternoon", "evening"] as TimeOfDay[])
      .filter((key) => groups[key].length > 0)
      .map((key) => ({
        label: getTimeOfDayLabel(key),
        key,
        posts: groups[key],
      }));
  }, [dayPosts]);

  return (
    <div className="flex-1 overflow-y-auto bg-muted/30 dark:bg-background">
      {isLoading ? (
        <CalendarMobileDayViewSkeleton count={6} />
      ) : timeGroups.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
          <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center mb-3">
            <CalendarOff className="h-6 w-6 text-muted-foreground" />
          </div>
          <p className="text-sm font-medium text-foreground mb-1">
            No posts for today
          </p>
          <p className="text-xs text-muted-foreground">
            Schedule a post to get started
          </p>
        </div>
      ) : (
        <div className="pb-6">
          {timeGroups.map((group) => (
            <div key={group.key}>
              {/* Section header */}
              <div className="px-4 py-1 sticky -top-0.5 z-10 bg-background dark:bg-muted">
                <h3 className="text-xs font-normal  text-muted-foreground uppercase tracking-wider">
                  {group.label}
                </h3>
              </div>

              {/* Post rows */}
              <div className="px-4 space-y-3">
                {group.posts.map((post) => (
                  <DayPostRow
                    key={post.bentoSchedulerId}
                    post={post}
                    onClick={() => onPostClick(post)}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// --- Individual compact post row ---

interface DayPostRowProps {
  post: AishaScheduler;
  onClick: () => void;
}

function DayPostRow({ post, onClick }: DayPostRowProps) {
  const isPublished = isAishaPublished(post.status);
  const isDraft = post.status === AishaSchedulerStatus.Draft;

  const scheduledDate = new Date(ensureUtcTimestamp(post.whenToPublish));
  const timeHour = format(scheduledDate, "hh:mm");
  const timePeriod = format(scheduledDate, "a").toUpperCase();

  const platform = normalizePlatform(post.platform);
  const thumbnail = getThumbnailUrl(post.content);
  const isVideo = post.content.contentType === AishaContentType.Video;

  const PlatformLogo = {
    instagram: InstagramLogo,
    facebook: FacebookLogo,
    tiktok: TikTokLogo,
  }[platform];

  const accountName = post.platformSpecificName || "Account";
  const displayName =
    platform === "instagram" && !accountName.startsWith("@")
      ? `@${accountName}`
      : accountName;

  // Title: first ~25 chars of caption
  const caption = post.content.textContent || "Untitled Post";
  const title =
    caption.length > 25 ? caption.substring(0, 22).trim() + "..." : caption;

  const typeLabel = getPostTypeLabel(post.content.contentType);

  const statusLabel = isPublished ? "Posted" : isDraft ? "Draft" : "Scheduled";

  const statusClass = isPublished
    ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300"
    : isDraft
      ? "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300"
      : "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300";

  return (
    <div
      onClick={onClick}
      className={cn(
        "bg-background dark:bg-accent rounded-lg p-3 mt-2 shadow-sm border border-border",
        "flex items-center justify-between",
        "active:scale-[0.99] transition-transform cursor-pointer",
        isDraft && "opacity-70",
      )}
    >
      {/* Left: Time column */}
      <div className="shrink-0 w-10 text-right pr-2 border-r border-border mr-3">
        <span className="block text-sm font-medium text-foreground">
          {timeHour}
        </span>
        <span className="block text-[10px] text-muted-foreground font-medium">
          {timePeriod}
        </span>
      </div>

      {/* Center: Thumbnail + Title/Account */}
      <div className="flex-1 flex items-center gap-3 min-w-0">
        {/* Thumbnail with platform badge overlay */}
        <div className="relative shrink-0">
          {thumbnail ? (
            <div className="w-10 h-10 rounded overflow-hidden border border-border relative">
              {isVideo ? (
                <video
                  src={thumbnail}
                  muted
                  playsInline
                  preload="metadata"
                  className="w-full h-full object-cover"
                />
              ) : (
                <Image
                  src={thumbnail}
                  alt="Thumbnail"
                  fill
                  className="object-cover"
                  sizes="40px"
                />
              )}
            </div>
          ) : (
            <div className="w-10 h-10 bg-muted rounded flex items-center justify-center border border-border">
              {isVideo ? (
                <Film className="w-4 h-4 text-muted-foreground" />
              ) : (
                <FileText className="w-4 h-4 text-muted-foreground" />
              )}
            </div>
          )}
          {/* Platform badge */}
          <div className="absolute -bottom-1 -right-1 bg-background dark:bg-accent rounded-full p-0.5 shadow-sm">
            <div className="w-4 h-4 rounded-full flex items-center justify-center">
              <span className="text-white text-[8px] font-bold leading-none">
                {PlatformLogo && (
                  <div className="absolute bottom-0.5 right-0.5 w-4.5 h-4.5 rounded-full bg-background dark:bg-accent flex items-center justify-center ring-1.5 ring-background dark:ring-accent">
                    <PlatformLogo className="w-3 h-3" />
                  </div>
                )}
              </span>
            </div>
          </div>
        </div>

        {/* Title + Account name */}
        <div className="flex flex-col min-w-0">
          <span className="text-sm font-medium text-foreground truncate">
            {title}
          </span>
          <span className="text-xs text-muted-foreground truncate">
            {displayName} • {typeLabel}
          </span>
        </div>
      </div>

      {/* Right: Status badge + Menu */}
      <div className="flex items-center gap-2 pl-2 shrink-0">
        <span
          className={cn(
            "px-2 py-0.5 text-[10px] font-medium uppercase rounded-sm whitespace-nowrap",
            statusClass,
          )}
        >
          {statusLabel}
        </span>
      </div>
    </div>
  );
}
