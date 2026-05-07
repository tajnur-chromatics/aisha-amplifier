"use client";

import { useRef, useState } from "react";
import InstagramLogo from "@/assets/logos/instagram";
import { Play } from "lucide-react";

interface InstagramVideoEmbedProps {
  permalink: string | undefined;
  mediaUrl: string;
  className?: string;
}

export default function InstagramVideoEmbed({
  permalink,
  mediaUrl,
  className = "",
}: InstagramVideoEmbedProps) {
  const [hasError, setHasError] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const handlePlayClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (videoRef.current) {
      videoRef.current.play();
      setIsPlaying(true);
    }
  };

  if (hasError) {
    return (
      <div
        className={`w-full aspect-square flex flex-col items-center justify-center p-8 bg-gray-100 dark:bg-gray-900 cursor-pointer hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors ${className}`}
      >
        <div className="w-20 h-20 mb-4 rounded-full bg-linear-to-br from-purple-500 to-pink-500 flex items-center justify-center">
          <InstagramLogo className="w-12 h-12 text-white" />
        </div>
        <p className="text-sm font-medium text-foreground text-center mb-1">
          Video not available for playback
        </p>
        <p className="text-xs text-muted-foreground text-center">
          Click to view on Instagram
        </p>
      </div>
    );
  }

  return (
    <div
      className={`relative w-full aspect-square bg-black cursor-pointer group overflow-hidden ${className}`}
    >
      {/* Video element for thumbnail */}
      <video
        ref={videoRef}
        src={mediaUrl}
        className={`w-full h-full object-fit ${isPlaying ? "show-controls" : ""}`}
        preload="metadata"
        playsInline
        controls={isPlaying}
        onError={() => setHasError(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => setIsPlaying(false)}
      />

      {/* Play button overlay - only show when not playing */}
      {!isPlaying && (
        <div
          className="absolute inset-0 flex items-center justify-center bg-black/30 hover:bg-black/40 transition-colors cursor-pointer"
          onClick={handlePlayClick}
        >
          <div className="w-20 h-20 rounded-full bg-white/90 hover:bg-white flex items-center justify-center shadow-lg transition-all">
            <Play className="w-10 h-10 text-gray-900 fill-gray-900 ml-1" />
          </div>
        </div>
      )}

      {/* Instagram logo indicator */}
      <div className="absolute top-3 left-3 w-8 h-8 rounded-full bg-white/90 flex items-center justify-center shadow-md">
        <InstagramLogo className="w-5 h-5 text-pink-500" />
      </div>
    </div>
  );
}
