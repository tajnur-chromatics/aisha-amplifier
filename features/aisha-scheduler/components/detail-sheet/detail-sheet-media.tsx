"use client";

import { ChevronDown, Expand, Heart, MessageCircle, ThumbsUp } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";
import { ImageLightbox } from "@/components/common/image-lightbox";
import { VideoPlayer } from "@/components/common/video-player/video-player";
import { Skeleton } from "@/components/ui/skeleton";
import { AishaContentType } from "@/features/aisha-scheduler/types";
import { renderHashtags } from "@/features/content-assistant/utils/render-hashtags";
import { cn } from "@/lib/utils";

interface DetailSheetMediaProps {
  caption: string;
  mediaUrl: string | null;
  contentType?: AishaContentType;
}

export function DetailSheetMedia({ caption, mediaUrl, contentType }: DetailSheetMediaProps) {
  const [isCaptionExpanded, setIsCaptionExpanded] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  // Reset states when switching between posts
  useEffect(() => {
    setImageLoaded(false);
    setIsCaptionExpanded(false);
    setIsLightboxOpen(false);
  }, [mediaUrl]);

  const isVideo = contentType != null && contentType === AishaContentType.Video;

  if (!mediaUrl && !caption) return null;

  // Text-only post
  if (!mediaUrl && caption) {
    return (
      <div className="rounded-[20px] bg-background dark:bg-accent p-4">
        <p className="text-[14px] font-medium text-[#4e566d] dark:text-muted-foreground leading-[140%] whitespace-pre-wrap">
          {renderHashtags(caption)}
        </p>
      </div>
    );
  }

  // Media post (with optional caption)
  return (
    <>
      <div className="relative rounded-[20px] overflow-hidden bg-muted">
        {caption && (
          <div className="p-3.5 bg-background dark:bg-accent/80">
            <div
              className={cn(
                "transition-all duration-300 ease-in-out",
                isCaptionExpanded && "max-h-[200px] overflow-y-auto",
              )}
            >
              <p
                className={cn(
                  "text-[14px] font-medium text-[#4e566d] dark:text-muted-foreground leading-[140%] whitespace-pre-wrap",
                  !isCaptionExpanded && caption.length > 120 && "line-clamp-3",
                )}
              >
                {renderHashtags(caption)}
              </p>
            </div>
            {caption.length > 120 && (
              <button
                type="button"
                data-testid="caption-toggle"
                onClick={() => setIsCaptionExpanded(!isCaptionExpanded)}
                className="flex items-center gap-1 mt-2 text-xs font-medium text-muted-foreground hover:text-primary transition-colors cursor-pointer"
              >
                <ChevronDown
                  className={cn("h-3.5 w-3.5 transition-transform duration-300", isCaptionExpanded && "rotate-180")}
                />
                {isCaptionExpanded ? "Show less" : "Show more"}
              </button>
            )}
          </div>
        )}

        {mediaUrl && (
          <div className="relative overflow-hidden">
            {isVideo ? (
              <div className="flex items-center justify-center max-h-[350px]">
                <VideoPlayer
                  src={mediaUrl}
                  aspectRatio="9:16"
                  autoPlay={false}
                  loop={false}
                  muted={true}
                  className="max-w-full max-h-[350px]"
                />
              </div>
            ) : (
              <>
                {!imageLoaded && (
                  <div className="relative flex items-center justify-center h-[200px]">
                    <Skeleton className="absolute inset-0 rounded-none animation-duration-[1s]" />
                  </div>
                )}
                {/* Blurred background layer */}
                {imageLoaded && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={mediaUrl}
                    alt=""
                    role="presentation"
                    className="absolute inset-0 w-full h-full object-cover blur-2xl scale-110 opacity-60"
                  />
                )}
                <Image
                  src={mediaUrl}
                  alt="Post preview"
                  width={600}
                  height={600}
                  className={cn(
                    "relative w-full max-h-[350px] object-contain transition-opacity duration-300",
                    imageLoaded ? "opacity-100" : "opacity-0 h-0",
                  )}
                  onLoad={() => setImageLoaded(true)}
                />
                {imageLoaded && (
                  <button
                    type="button"
                    onClick={() => setIsLightboxOpen(true)}
                    className="absolute bottom-2.5 left-2.5 z-10 h-8 w-8 flex items-center justify-center rounded-lg bg-black/40 backdrop-blur-sm border border-white/10 text-white/90 hover:bg-black/60 hover:text-white transition-all duration-200 cursor-pointer group"
                    data-testid="image-preview-button"
                  >
                    <Expand className="h-3.5 w-3.5 transition-transform duration-200 group-hover:scale-110" />
                  </button>
                )}
              </>
            )}
          </div>
        )}

        <div className="flex items-center justify-between px-3.5 py-2.5 bg-background dark:bg-accent/80">
          <div className="flex items-center gap-3 cursor-not-allowed">
            <Heart className="h-5 w-5 text-muted-foreground" />
            <ThumbsUp className="h-5 w-5 text-muted-foreground" />
          </div>
          <div className="flex items-center gap-1.5 text-muted-foreground cursor-not-allowed">
            <MessageCircle className="h-5 w-5" />
            <span className="text-sm font-medium">Comment</span>
          </div>
        </div>
      </div>

      {/* Image Lightbox */}
      <ImageLightbox src={mediaUrl} alt="Instagram preview" open={isLightboxOpen} onOpenChange={setIsLightboxOpen} />
    </>
  );
}
