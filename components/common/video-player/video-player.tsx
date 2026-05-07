"use client";

import { cn } from "@/lib/utils";
import type { AspectRatioType } from "@/features/social/reel-generator/types";

interface VideoPlayerProps {
  src: string;
  aspectRatio?: AspectRatioType;
  className?: string;
  autoPlay?: boolean;
  loop?: boolean;
  muted?: boolean;
  poster?: string;
}

// Helper to convert aspect ratio string to Tailwind class
const getAspectRatioClass = (ratio: AspectRatioType): string => {
  const ratioMap: Record<AspectRatioType, string> = {
    "9:16": "aspect-[9/16]",
    "1:1": "aspect-square",
    "16:9": "aspect-video",
    "4:5": "aspect-[4/5]",
  };
  return ratioMap[ratio] || "aspect-video";
};

export function VideoPlayer({
  src,
  aspectRatio = "16:9",
  className,
  autoPlay = false,
  loop = false,
  muted = false,
  poster,
}: VideoPlayerProps) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-lg border bg-black shadow-sm w-full",
        getAspectRatioClass(aspectRatio),
        className
      )}
    >
      <video
        src={src}
        poster={poster}
        autoPlay={autoPlay}
        loop={loop}
        muted={muted}
        controls
        playsInline
        className="show-controls h-full w-full object-contain"
      />
    </div>
  );
}
