// Reason for Deprecation 
// this modal has been using in unified-post-modal.tsx
// Check that for deprecation reason

"use client";

import { useState } from "react";
import Image from "next/image";
import { ChevronDown } from "lucide-react";
import { VideoPlayer } from "@/components/common/video-player/video-player";
import type { AishaScheduler } from "@/features/aisha-scheduler/types";
import {
  AishaContentType,
  getContentMedia,
} from "@/features/aisha-scheduler/types";
import { cn } from "@/lib/utils";

interface PostMediaPreviewProps {
  schedule: AishaScheduler;
}

export function PostMediaPreview({ schedule }: PostMediaPreviewProps) {
  const [isCaptionExpanded, setIsCaptionExpanded] = useState(false);

  const caption = schedule.content.textContent || "";

  // Get media from content
  const getMedia = () => {
    const media = getContentMedia(schedule.content);
    if (!media) return null;
    if (media.type === "video") {
      return { type: "video" as const, url: media.url, thumbnail: media.url };
    }
    return { type: "image" as const, url: media.url };
  };

  const media = getMedia();
  const isTextOnlyPost =
    schedule.content.contentType === AishaContentType.Text && !media;

  // Text-only post — render caption card
  if (isTextOnlyPost && caption) {
    return (
      <div className="rounded-[20px] bg-muted p-4 max-h-[200px] overflow-y-auto">
        <p className="text-base font-medium leading-relaxed">{caption}</p>
      </div>
    );
  }

  // No media and no text — nothing to show
  if (!media?.url && isTextOnlyPost) return null;

  return (
    <div className="relative rounded-[20px] overflow-hidden h-[323px] bg-muted">
      {media?.url ? (
        media.type === "video" ? (
          <>
            {media.thumbnail && (
              <Image
                src={media.thumbnail}
                alt="Video thumbnail"
                fill
                className="object-cover"
              />
            )}
            <div className="absolute inset-0 flex items-center justify-center">
              <VideoPlayer
                src={media.url}
                poster={media.thumbnail}
                aspectRatio="9:16"
                autoPlay={false}
                loop={false}
                muted={true}
                className="max-w-full max-h-full"
              />
            </div>
          </>
        ) : (
          <Image
            src={media.url}
            alt="Post preview"
            fill
            className="object-cover"
          />
        )
      ) : (
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-muted-foreground text-sm">
            No media preview
          </span>
        </div>
      )}

      {/* Caption overlay */}
      {caption && (
        <div className="absolute bottom-0 left-0 right-0 backdrop-blur-[50px] bg-gradient-to-t from-black/40 to-transparent p-3.5">
          <div
            className={cn(
              "transition-all duration-300 ease-in-out",
              isCaptionExpanded && "max-h-[200px] overflow-y-auto",
            )}
          >
            <p
              className={cn(
                "text-base text-white font-medium leading-relaxed",
                !isCaptionExpanded && caption.length > 120 && "line-clamp-3",
              )}
            >
              {caption}
            </p>
          </div>
          {caption.length > 120 && (
            <button
              onClick={() => setIsCaptionExpanded(!isCaptionExpanded)} data-testid="expand-caption"
              className="flex items-center gap-1 mt-2 text-xs font-medium text-white/80 hover:text-white transition-colors cursor-pointer"
            >
              <ChevronDown
                className={cn(
                  "h-3.5 w-3.5 transition-transform duration-300",
                  isCaptionExpanded && "rotate-180",
                )}
              />
              {isCaptionExpanded ? "Show less" : "Show more"}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
