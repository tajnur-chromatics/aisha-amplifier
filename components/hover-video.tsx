"use client";

import { Play } from "lucide-react";
import { useCallback, useRef, useState } from "react";
import { cn } from "@/lib/utils";

interface HoverVideoProps {
  src: string;
  className?: string;
  videoClassName?: string;
  preload?: "metadata" | "auto" | "none";
  blurredBackground?: boolean;
  showControls?: boolean;
  onError?: () => void;
  onLoadedData?: () => void;
}

export function HoverVideo({
  src,
  className,
  videoClassName,
  preload = "metadata",
  blurredBackground,
  showControls,
  onError,
  onLoadedData,
}: HoverVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isHovering, setIsHovering] = useState(false);

  const handleMouseEnter = useCallback(() => {
    setIsHovering(true);
    videoRef.current?.play().catch(() => {});
  }, []);

  const handleMouseLeave = useCallback(() => {
    setIsHovering(false);
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
  }, []);

  return (
    <div
      className={cn("relative overflow-hidden", className)}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      data-testid="hover-video"
    >
      {blurredBackground && (
        <video
          src={src}
          muted
          playsInline
          preload="metadata"
          aria-hidden
          className="absolute inset-0 w-full h-full object-cover blur-2xl scale-110 opacity-60 pointer-events-none"
        />
      )}
      <video
        ref={videoRef}
        src={src}
        muted
        loop
        playsInline
        preload={preload}
        controls={showControls}
        className={videoClassName}
        onError={onError}
        onLoadedData={onLoadedData}
      />
      {!showControls && (
        <div
          className={cn(
            "absolute inset-0 flex items-center justify-center transition-opacity duration-300 pointer-events-none",
            isHovering ? "opacity-0" : "opacity-100",
          )}
        >
          <div className="h-10 w-10 rounded-full bg-black/50 flex items-center justify-center">
            <Play className="h-5 w-5 text-white fill-white ml-0.5" />
          </div>
        </div>
      )}
    </div>
  );
}
