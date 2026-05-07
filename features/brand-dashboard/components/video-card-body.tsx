import { Play } from "lucide-react";
import { useCallback, useRef, useState } from "react";

export function VideoCardBody({ mediaUrl, textContent }: { mediaUrl?: string; textContent?: string }) {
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
      className="relative w-full h-63 bg-linear-to-br from-gray-400 via-gray-500 to-gray-600"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      data-testid="video-card-body"
    >
      {mediaUrl && (
        <video
          ref={videoRef}
          src={mediaUrl}
          muted
          loop
          playsInline
          preload="metadata"
          className="absolute inset-0 w-full h-full object-cover"
          onError={(e) => (e.currentTarget.style.display = "none")}
        />
      )}

      {/* Play icon — hides on hover */}
      <div
        className={`absolute inset-0 flex items-center justify-center transition-opacity duration-300 ${
          isHovering ? "opacity-0" : "opacity-100"
        }`}
        data-testid="video-card-body"
      >
        <div className="w-10 h-10 rounded-full bg-black/50 flex items-center justify-center">
          <Play className="w-5 h-5 text-white fill-white" />
          <span className="sr-only">Play video</span>
        </div>
      </div>

      {/* Caption overlay */}
      {textContent && (
        <div className="px-4 py-6 absolute bottom-0 w-full bg-linear-to-t from-black/90 via-black/75 to-transparent backdrop-blur-sm">
          <p className="text-sm text-white/80 line-clamp-2">{textContent}</p>
        </div>
      )}
    </div>
  );
}
