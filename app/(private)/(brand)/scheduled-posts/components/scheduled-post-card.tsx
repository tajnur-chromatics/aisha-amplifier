"use client";

import { format } from "date-fns";
import { Bookmark, EllipsisVertical, Heart, MessageCircle, Play, Send, Share2, ThumbsUp, Trash2 } from "lucide-react";
import Image from "next/image";
import FacebookLogo from "@/assets/logos/facebook";
import InstagramLogo from "@/assets/logos/instagram";
import TikTokLogo from "@/assets/logos/tiktok";
import { VideoPlayer } from "@/components/common/video-player/video-player";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { ScheduleListItem } from "@/features/scheduling/types";
import { useConnectedPages } from "@/features/social-connections/facebook/hooks/use-connected-pages";
import { useTikTokConnectionStatus } from "@/features/social-connections/tiktok/hooks/use-tiktok-connection-status";
import { ensureUtcTimestamp } from "@/utils/date";

interface ScheduledPostCardProps {
  schedule: ScheduleListItem;
  onEdit: (schedule: ScheduleListItem) => void;
  onDelete: (id: number) => void;
  onPublishNow?: (schedule: ScheduleListItem) => void;
}

export function ScheduledPostCard({ schedule, onEdit, onDelete, onPublishNow }: ScheduledPostCardProps) {
  const scheduledDate = new Date(ensureUtcTimestamp(schedule.whenToPublish));
  const { data: pages } = useConnectedPages();
  const { data: tiktokConnection } = useTikTokConnectionStatus();

  // Get platform-specific account info
  const getPlatformInfo = () => {
    switch (schedule.platformToPublish) {
      case "instagram": {
        const activePage = pages?.find((page) => page.isActive);
        const username = activePage?.instagramUsername;
        const displayName = username?.startsWith("@") ? username.slice(1) : username;
        return {
          name: displayName || "Instagram Account",
          initial: displayName?.charAt(0).toUpperCase() || "I",
          avatarClass: "bg-gradient-to-br from-purple-500 to-pink-500",
          logo: InstagramLogo,
        };
      }
      case "facebook": {
        const activePage = pages?.find((page) => page.isActive);
        return {
          name: activePage?.pageName || "Facebook Page",
          initial: activePage?.pageName?.[0]?.toUpperCase() || "F",
          avatarClass: "bg-blue-600",
          logo: FacebookLogo,
        };
      }
      case "tiktok": {
        return {
          name: tiktokConnection?.displayName || "TikTok Account",
          initial: tiktokConnection?.displayName?.[0]?.toUpperCase() || "T",
          avatarClass: "bg-black dark:bg-cyan-400",
          logo: TikTokLogo,
        };
      }
      default: {
        console.error(
          `Unknown platform: ${schedule.platformToPublish} for schedule ID: ${schedule?.customGeneratorPublishSchedulerId}`,
        );
        return {
          name: "Unknown Platform",
          initial: "?",
          avatarClass: "bg-gray-500",
          logo: () => null,
        };
      }
    }
  };

  const platformInfo = getPlatformInfo();

  // Render caption with hashtag styling
  const renderCaption = () => {
    const text = schedule.post.caption || schedule.post.title || schedule.post.content;
    if (!text) return null;

    const parts = text.split(/(#\w+)/g);
    return parts.map((part, index) => {
      if (part.startsWith("#")) {
        return (
          <span key={index} className="text-blue-600 dark:text-blue-400">
            {part}
          </span>
        );
      }
      return <span key={index}>{part}</span>;
    });
  };

  // Get media content
  const getMediaContent = () => {
    // Handle video content (Reels)
    if (schedule.post.videoUrl) {
      return (
        <div className="relative w-full bg-gray-100 dark:bg-gray-900">
          <VideoPlayer
            src={schedule.post.videoUrl}
            poster={schedule.post.thumbnailUrl || undefined}
            aspectRatio={schedule.platformToPublish === "tiktok" ? "9:16" : "1:1"}
            autoPlay={false}
            loop={false}
            muted={true}
            className="w-full max-h-[50vh]"
          />
        </div>
      );
    }

    // Handle image content
    if (schedule.post.imageUrls) {
      const imageUrl = JSON.parse(schedule.post.imageUrls || "[]")[0];
      return (
        <div className="relative w-full bg-gray-100 dark:bg-gray-900">
          <Image
            src={imageUrl}
            alt={schedule.post.caption || "Post preview"}
            width={0}
            height={0}
            sizes="100vw"
            className="w-full max-h-[50vh] object-contain"
          />
        </div>
      );
    }

    // No media (text-only post)
    return null;
  };

  // Instagram-style card
  if (schedule.platformToPublish === "instagram") {
    return (
      <Card className="w-full max-w-[500px] mx-auto max-h-[95vh] flex flex-col overflow-hidden bg-white dark:bg-gray-950">
        {/* Header */}
        <div className="flex items-center justify-between p-3 border-b flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="relative">
              <Avatar className={`h-8 w-8 ${platformInfo.avatarClass}`}>
                <AvatarFallback className={`${platformInfo.avatarClass} text-white text-xs`}>
                  {platformInfo.initial}
                </AvatarFallback>
              </Avatar>
              {/* Platform Logo Badge */}
              <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-background rounded-full p-0.5 border border-border flex items-center justify-center">
                <platformInfo.logo className="w-full h-full" />
              </div>
            </div>
            <div className="flex flex-col">
              <p className="font-semibold text-sm">{platformInfo.name}</p>
              <p className="text-xs text-muted-foreground">
                Scheduled for {format(scheduledDate, "MMM d 'at' h:mm a")} (local time) on Instagram
              </p>
            </div>
          </div>

          {/* Action Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <EllipsisVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onEdit(schedule)}>Edit Schedule</DropdownMenuItem>
              {onPublishNow && (
                <>
                  <DropdownMenuItem onClick={() => onPublishNow(schedule)}>
                    <Play className="h-4 w-4 mr-2" />
                    Publish Now
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                </>
              )}
              <DropdownMenuItem
                onClick={() => onDelete(schedule.customGeneratorPublishSchedulerId)}
                className="text-destructive"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Media */}
        <div className="relative w-full flex-shrink-0">{getMediaContent()}</div>

        {/* Actions & Caption */}
        <div className="p-3 space-y-2 flex-1 min-h-0">
          {/* Instagram Engagement Buttons */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground" disabled>
                <Heart className="h-6 w-6" />
              </Button>
              <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground" disabled>
                <MessageCircle className="h-6 w-6" />
              </Button>
              <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground" disabled>
                <Send className="h-6 w-6" />
              </Button>
            </div>
            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground" disabled>
              <Bookmark className="h-6 w-6" />
            </Button>
          </div>

          {/* Caption */}
          {renderCaption() && (
            <div className="space-y-1">
              <p className="text-sm">
                <span className="font-semibold mr-2">{platformInfo.name}</span>
                {renderCaption()}
              </p>
            </div>
          )}
        </div>
      </Card>
    );
  }

  // Facebook-style card
  if (schedule.platformToPublish === "facebook") {
    return (
      <Card className="w-full max-w-[500px] mx-auto overflow-hidden">
        {/* Post Header */}
        <div className="p-4">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="relative">
                <Avatar className={platformInfo.avatarClass}>
                  <AvatarFallback className={`${platformInfo.avatarClass} text-white`}>
                    {platformInfo.initial}
                  </AvatarFallback>
                </Avatar>
                {/* Platform Logo Badge */}
                <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-background rounded-full p-0.5 border border-border flex items-center justify-center">
                  <platformInfo.logo className="w-full h-full" />
                </div>
              </div>
              <div>
                <p className="font-semibold">{platformInfo.name}</p>
                <p className="text-sm text-muted-foreground">
                  Scheduled for {format(scheduledDate, "MMM d 'at' h:mm a")} (local time) on Facebook
                </p>
              </div>
            </div>

            {/* Action Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <EllipsisVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => onEdit(schedule)}>Edit Schedule</DropdownMenuItem>
                {onPublishNow && (
                  <>
                    <DropdownMenuItem onClick={() => onPublishNow(schedule)}>
                      <Play className="h-4 w-4 mr-2" />
                      Publish Now
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                  </>
                )}
                <DropdownMenuItem
                  onClick={() => onDelete(schedule.customGeneratorPublishSchedulerId)}
                  className="text-destructive"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Post Content - Caption before media for Facebook */}
        {renderCaption() && (
          <div className="px-4 pb-3">
            <p className="whitespace-pre-wrap text-sm">{renderCaption()}</p>
          </div>
        )}

        {/* Media Content */}
        <div className="relative w-full">{getMediaContent()}</div>

        {/* Engagement Section */}
        <div className="p-4 space-y-3">
          {/* Action Buttons */}
          <div className="flex items-center justify-between py-2 border-t">
            <Button variant="ghost" size="sm" className="flex-1 gap-2 text-muted-foreground" disabled>
              <ThumbsUp className="h-4 w-4" />
              Like
            </Button>
            <Button variant="ghost" size="sm" className="flex-1 gap-2 text-muted-foreground" disabled>
              <MessageCircle className="h-4 w-4" />
              Comment
            </Button>
            <Button variant="ghost" size="sm" className="flex-1 gap-2 text-muted-foreground" disabled>
              <Share2 className="h-4 w-4" />
              Share
            </Button>
          </div>
        </div>
      </Card>
    );
  }

  // TikTok-style card (similar to Instagram)
  return (
    <Card className="w-full max-w-[500px] mx-auto max-h-[95vh] flex flex-col overflow-hidden bg-white dark:bg-gray-950">
      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="relative">
            <Avatar className={`h-8 w-8 ${platformInfo.avatarClass}`}>
              <AvatarFallback className={`${platformInfo.avatarClass} text-white text-xs`}>
                {platformInfo.initial}
              </AvatarFallback>
            </Avatar>
            {/* Platform Logo Badge */}
            <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-background rounded-full p-0.5 border border-border flex items-center justify-center">
              <platformInfo.logo className="w-full h-full" />
            </div>
          </div>
          <div className="flex flex-col">
            <p className="font-semibold text-sm">{platformInfo.name}</p>
            <p className="text-xs text-muted-foreground">
              Scheduled for {format(scheduledDate, "MMM d 'at' h:mm a")} (local time) on TikTok
            </p>
          </div>
        </div>

        {/* Action Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <EllipsisVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onEdit(schedule)}>Edit Schedule</DropdownMenuItem>
            {onPublishNow && (
              <>
                <DropdownMenuItem onClick={() => onPublishNow(schedule)}>
                  <Play className="h-4 w-4 mr-2" />
                  Publish Now
                </DropdownMenuItem>
                <DropdownMenuSeparator />
              </>
            )}
            <DropdownMenuItem
              onClick={() => onDelete(schedule.customGeneratorPublishSchedulerId)}
              className="text-destructive"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Media */}
      <div className="relative w-full flex-shrink-0">{getMediaContent()}</div>

      {/* Actions & Caption */}
      <div className="p-3 space-y-2 flex-1 min-h-0">
        {/* TikTok Engagement Buttons */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground" disabled>
              <Heart className="h-6 w-6" />
            </Button>
            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground" disabled>
              <MessageCircle className="h-6 w-6" />
            </Button>
            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground" disabled>
              <Share2 className="h-6 w-6" />
            </Button>
          </div>
          <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground" disabled>
            <Bookmark className="h-6 w-6" />
          </Button>
        </div>

        {/* Caption */}
        {renderCaption() && (
          <div className="space-y-1">
            <p className="text-sm">
              <span className="font-semibold mr-2">{platformInfo.name}</span>
              {renderCaption()}
            </p>
          </div>
        )}
      </div>
    </Card>
  );
}
