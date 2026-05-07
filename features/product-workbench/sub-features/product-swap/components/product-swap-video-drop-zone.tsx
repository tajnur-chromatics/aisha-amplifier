"use client";

import { Film, Pause, Play, Volume2, VolumeX, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import type { SlotAsset } from "../../shared/types/workbench-slot.types";

interface VideoDropZoneProps {
  asset: SlotAsset | null;
  onClear: () => void;
  onTap: () => void;
  hasError?: boolean;
}

function formatTime(secs: number): string {
  if (!Number.isFinite(secs) || secs < 0) return "0:00";
  const m = Math.floor(secs / 60);
  const s = Math.floor(secs % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function VideoDropZone({ asset, onClear, onTap, hasError }: VideoDropZoneProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isScrubbing, setIsScrubbing] = useState(false);

  useEffect(() => {
    setIsPlaying(false);
    setCurrent(0);
    setDuration(0);
  }, [asset?.url]);

  useEffect(() => {
    if (!isScrubbing) return;
    const stop = () => setIsScrubbing(false);
    window.addEventListener("mouseup", stop);
    window.addEventListener("touchend", stop);
    return () => {
      window.removeEventListener("mouseup", stop);
      window.removeEventListener("touchend", stop);
    };
  }, [isScrubbing]);

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => {});
    } else {
      v.pause();
    }
  };

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    setMuted((m) => !m);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = videoRef.current;
    if (!v) return;
    const next = Number(e.target.value);
    v.currentTime = next;
    setCurrent(next);
  };

  return (
    <div
      data-testid="video-drop-zone"
      className={cn(
        "relative w-full aspect-[4/5] rounded-2xl overflow-hidden border-2 transition-all duration-200",
        hasError
          ? "border-destructive bg-destructive/5 shadow-lg shadow-destructive/10"
          : asset
            ? "border-border bg-black"
            : "border-dashed border-border bg-muted dark:bg-white/10 hover:border-primary/60 hover:bg-muted/40 cursor-pointer",
      )}
      role={!asset ? "button" : undefined}
      tabIndex={!asset ? 0 : undefined}
      onClick={!asset ? onTap : undefined}
      onKeyDown={
        !asset
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onTap();
              }
            }
          : undefined
      }
    >
      {asset ? (
        <>
          <video
            src={asset.url}
            muted
            playsInline
            preload="metadata"
            aria-hidden
            className="absolute inset-0 w-full h-full object-cover blur-2xl scale-110 opacity-60 pointer-events-none"
          />
          <div className="absolute inset-0 bg-black/25" />
          <video
            ref={videoRef}
            src={asset.url}
            playsInline
            muted={muted}
            preload="auto"
            onClick={togglePlay}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
            onTimeUpdate={(e) => {
              if (!isScrubbing) setCurrent(e.currentTarget.currentTime);
            }}
            onEnded={() => setIsPlaying(false)}
            className="relative z-10 w-full h-full object-contain cursor-pointer"
          />

          {!isPlaying && (
            <button
              type="button"
              onClick={togglePlay}
              aria-label="Play video"
              className="absolute inset-0 z-20 flex items-center justify-center group"
            >
              <span className="rounded-full bg-black/55 backdrop-blur-md border border-white/20 p-4 transition-transform group-hover:scale-110">
                <Play className="h-7 w-7 text-white fill-white" />
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onClear();
            }}
            data-testid="video-slot-clear"
            aria-label="Clear source video"
            className="absolute top-3 right-3 z-30 rounded-full bg-black/50 backdrop-blur-md border border-white/20 p-1.5 hover:bg-destructive hover:border-destructive transition-colors"
          >
            <X className="h-3.5 w-3.5 text-white" />
          </button>

          <div
            className="absolute bottom-0 left-0 right-0 z-20 px-3 pb-3 pt-8 bg-gradient-to-t from-black/80 via-black/40 to-transparent"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2 mb-2">
              <Film className="h-3.5 w-3.5 text-white/80" />
              <span className="text-[10px] font-bold tracking-widest uppercase text-white/80">Source video</span>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={togglePlay}
                aria-label={isPlaying ? "Pause" : "Play"}
                className="rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-sm border border-white/20 p-1.5 transition-colors flex-shrink-0"
              >
                {isPlaying ? (
                  <Pause className="h-3.5 w-3.5 text-white fill-white" />
                ) : (
                  <Play className="h-3.5 w-3.5 text-white fill-white" />
                )}
              </button>

              <span className="text-[11px] tabular-nums font-medium text-white/90 flex-shrink-0">
                {formatTime(current)}
              </span>

              <input
                type="range"
                min={0}
                max={duration || 0}
                step={0.01}
                value={current}
                onChange={handleSeek}
                onMouseDown={() => setIsScrubbing(true)}
                onMouseUp={() => setIsScrubbing(false)}
                onTouchStart={() => setIsScrubbing(true)}
                onTouchEnd={() => setIsScrubbing(false)}
                aria-label="Seek"
                className="flex-1 h-1 accent-white cursor-pointer"
                style={{
                  background: `linear-gradient(to right, rgba(255,255,255,0.95) ${
                    duration ? (current / duration) * 100 : 0
                  }%, rgba(255,255,255,0.25) ${duration ? (current / duration) * 100 : 0}%)`,
                  borderRadius: 9999,
                  appearance: "none",
                  WebkitAppearance: "none",
                }}
              />

              <span className="text-[11px] tabular-nums font-medium text-white/70 flex-shrink-0">
                {formatTime(duration)}
              </span>

              <button
                type="button"
                onClick={toggleMute}
                aria-label={muted ? "Unmute" : "Mute"}
                className="rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-sm border border-white/20 p-1.5 transition-colors flex-shrink-0"
              >
                {muted ? (
                  <VolumeX className="h-3.5 w-3.5 text-white" />
                ) : (
                  <Volume2 className="h-3.5 w-3.5 text-white" />
                )}
              </button>
            </div>
          </div>
        </>
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
          <div className="w-14 h-14 rounded-2xl border bg-background shadow-sm flex items-center justify-center">
            <Film className="h-7 w-7 text-muted-foreground/50" />
          </div>
          <div className="text-center px-6">
            <p className="text-sm font-semibold text-foreground/70">Source video</p>
            <p className="text-xs text-muted-foreground mt-0.5">Tap to pick a video</p>
            <p className="text-[9px] tracking-widest font-medium text-muted-foreground/40 mt-2 uppercase">
              MP4 · MOV · WEBM
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
