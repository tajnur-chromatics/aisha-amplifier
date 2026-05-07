"use client";

import { ImageIcon, MessageSquareText, Sparkle, Video } from "lucide-react";
import { getPlatformLogo } from "@/features/engagement-center/utils/platform-utils";
import { InteractionHistoryItem } from "../types/aisha-comment-types";
import { formatRelativeTime } from "../utils/format";

// Interaction History Card Component
interface InteractionHistoryCardProps {
  interaction: InteractionHistoryItem;
}

export function InteractionHistoryCard({ interaction }: InteractionHistoryCardProps) {
  const PlatformLogo = getPlatformLogo(interaction.platform);
  const hasImage = interaction.commentImageUrl && interaction.commentImageUrl.trim() !== "";
  const hasVideo = interaction.commentVideoUrl && interaction.commentVideoUrl.trim() !== "";
  const hasMedia = hasImage || hasVideo;

  return (
    <div className="w-full p-3 rounded-xl flex flex-col gap-2.5 bg-[#F7F7F7] dark:bg-white/10">
      {/* Comment Text */}
      <div className="flex items-center justify-between gap-2">
        <div className="space-y-2">
          <p className="font-medium text-sm leading-[1.4] text-gray-700 dark:text-slate-300 line-clamp-3">
            {interaction.commentText}
          </p>
          <p className="flex items-center gap-1 text-xs text-gray-500 dark:text-slate-400">
            <MessageSquareText className="h-3 w-3" />
            Comment
            {" . "}
            {formatRelativeTime(interaction.commentedOnUtc)}
          </p>
        </div>

        {interaction.postPlatformLink && (
          <a
            href={interaction.postPlatformLink}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-xs font-medium text-primary px-2 py-1 rounded-lg bg-primary/10 mb-auto"
          >
            <PlatformLogo className="h-4 w-4" />
            View
          </a>
        )}
      </div>

      <div className="p-3 bg-white dark:bg-white/10 rounded-x space-y-2">
        <div className="flex items-center gap-1">
          <div className="bg-primary p-0.5 rounded-full">
            <Sparkle className="h-1 w-1 text-white fill-white" />
          </div>
          <span className="text-xs font-medium text-primary dark:text-gray-300">AI Reply</span>
        </div>
        <p className="text-sm text-gray-700 dark:text-slate-300">{interaction.reply}</p>
      </div>

      {/* Media Indicators */}
      {hasMedia && (
        <div className="flex items-center gap-2">
          {hasImage && (
            <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-slate-400">
              <ImageIcon className="h-3 w-3" />
              <span>Image</span>
            </div>
          )}
          {hasVideo && (
            <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-slate-400">
              <Video className="h-3 w-3" />
              <span>Video</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
