"use client";

import { ScheduleInstagramImageDialog } from "@/features/content-assistant/components/schedule-instagram-image-dialog";
import { ScheduleFacebookPostDialog } from "@/features/content-assistant/components/schedule-facebook-post-dialog";
import { ScheduleInstagramReelDialog } from "@/features/content-assistant/components/schedule-instagram-reel-dialog";
import type { ScheduleListItem } from "@/features/scheduling/types";

interface EditScheduleDialogProps {
  schedule: ScheduleListItem;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EditScheduleDialog({
  schedule,
  open,
  onOpenChange,
}: EditScheduleDialogProps) {
  // Determine which dialog to show based on post type and platform
  const { typeOfPost, platformToPublish } = schedule;
  const imageUrl = JSON.parse(schedule.post.imageUrls || "null")?.[0] || null;

  // For Instagram Image posts
  if (
    typeOfPost?.toLowerCase() === "image" &&
    (platformToPublish === "instagram" || platformToPublish === "facebook") &&
    schedule.customImageGeneratorId
  ) {
    return (
      <ScheduleInstagramImageDialog
        open={open}
        onOpenChange={onOpenChange}
        customImageGeneratorId={schedule.customImageGeneratorId}
        initialCaption={schedule.post.caption || ""}
        imageUrl={imageUrl}
        onScheduleSuccess={() => onOpenChange(false)}
        scheduleId={schedule.customGeneratorPublishSchedulerId}
        initialPlatform={platformToPublish as "instagram" | "facebook"}
        initialPageId={schedule.userPageTokenId || undefined}
        initialDateTime={schedule.whenToPublish}
      />
    );
  }

  // For Facebook Posts
  if (
    typeOfPost?.toLowerCase() === "post" &&
    platformToPublish === "facebook" &&
    schedule.customPostGeneratorId
  ) {
    return (
      <ScheduleFacebookPostDialog
        open={open}
        onOpenChange={onOpenChange}
        customPostGeneratorId={schedule.customPostGeneratorId}
        initialCaption={schedule.post.content || schedule.post.caption || ""}
        onScheduleSuccess={() => onOpenChange(false)}
        scheduleId={schedule.customGeneratorPublishSchedulerId}
        initialPageId={schedule.userPageTokenId || undefined}
        initialDateTime={schedule.whenToPublish}
      />
    );
  }

  // For Reels (Instagram, Facebook, TikTok)
  if (typeOfPost?.toLowerCase() === "reel" && schedule.customReelGeneratorId) {
    return (
      <ScheduleInstagramReelDialog
        open={open}
        onOpenChange={onOpenChange}
        customReelGeneratorId={schedule.customReelGeneratorId}
        initialCaption={schedule.post.caption || ""}
        videoUrl={schedule.post.videoUrl || ""}
        thumbnailUrl={schedule.post.thumbnailUrl}
        onScheduleSuccess={() => onOpenChange(false)}
        scheduleId={schedule.customGeneratorPublishSchedulerId}
        initialPlatform={platformToPublish as "instagram" | "facebook" | "tiktok"}
        initialPageId={schedule.userPageTokenId || undefined}
        initialTikTokTokenId={schedule.userTikTokTokenId || undefined}
        initialDateTime={schedule.whenToPublish}
      />
    );
  }

  // Fallback - shouldn't reach here
  console.error("Unknown post type or platform combination:", schedule);
  return null;
}
