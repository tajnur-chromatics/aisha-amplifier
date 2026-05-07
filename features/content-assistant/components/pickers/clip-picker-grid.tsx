"use client";

import { Check, Clapperboard, LayoutGrid, Play, Sparkles } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { brandAssetToClipItem } from "@/features/content-assistant/utils/clip-mappers";
import { cn } from "@/lib/utils";
import type { ChatMention, ClipItem, ClipPickerData } from "@/types/reel-wizard";
import { AssetBrowserDialog } from "./asset-browser-dialog";
import { PickerHeader } from "./picker-header";

// BE match_score is 0..5; 3+ flags a strong match worth surfacing in the UI.
const TOP_MATCH_THRESHOLD = 3;

interface ClipPickerGridProps {
  data: ClipPickerData;
  isStale?: boolean;
  preselectedId?: number | null;
  onSelect: (mention: ChatMention) => void;
  onSkip: () => void;
}

export function ClipPickerGrid({ data, isStale, preselectedId, onSelect, onSkip }: ClipPickerGridProps) {
  const [selectedId, setSelectedId] = useState<number | null>(preselectedId ?? null);
  const [previewClip, setPreviewClip] = useState<ClipItem | null>(null);
  const [browseOpen, setBrowseOpen] = useState(false);
  // Locally-uploaded clips appended after the agent's static suggestions so
  // a fresh upload from the browse dialog appears in chat immediately.
  const [extraClips, setExtraClips] = useState<ClipItem[]>([]);
  const clips = useMemo(() => {
    const base = data?.clips ?? [];
    if (extraClips.length === 0) return base;
    const seen = new Set(base.map((c) => c.id));
    return [...base, ...extraClips.filter((c) => !seen.has(c.id))];
  }, [data?.clips, extraClips]);
  if (clips.length === 0) return null;

  const selected = clips.find((c) => c.id === selectedId);
  const useDisabled = isStale || !selected;
  const topMatch = clips.reduce<ClipItem | null>(
    (acc, c) => (acc == null || c.match_score > acc.match_score ? c : acc),
    null,
  );

  function handleUse() {
    if (!selected) return;
    onSelect({
      id: selected.id,
      kind: "clip",
      // Agent's static suggestions don't carry source — those are always stock.
      clip_source: selected.source ?? "clip_library",
      label: selected.title || `Clip #${selected.id}`,
      thumbnailUrl: selected.thumbnail_url || undefined,
    });
  }

  const noun = clips.length === 1 ? "clip" : "clips";

  return (
    <>
      <div
        data-testid="picker-clip"
        className={cn(
          "rounded-xl border border-border bg-card/40 p-3 flex flex-col gap-3 w-full max-w-[560px]",
          isStale && "opacity-60 pointer-events-none grayscale",
        )}
      >
        <PickerHeader
          icon={<Clapperboard className="h-3.5 w-3.5 text-amber-500" />}
          title="Clips"
          meta={`${clips.length} of ${data.total_count} ${noun}`}
          isStale={isStale}
        />
        <div className="grid grid-cols-2 gap-3">
          {clips.map((clip) => (
            <ClipTile
              key={clip.id}
              clip={clip}
              isTopMatch={topMatch?.id === clip.id && clip.match_score >= TOP_MATCH_THRESHOLD}
              selected={selectedId === clip.id}
              onSelect={() => setSelectedId(clip.id)}
              onPreview={() => setPreviewClip(clip)}
            />
          ))}
        </div>
        {!isStale && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => setBrowseOpen(true)}
            className="cursor-pointer w-full h-8 text-xs"
            data-testid="picker-clip-browse"
          >
            <LayoutGrid className="h-3 w-3 mr-1" />
            Browse all clips
          </Button>
        )}
        <div className="flex items-center justify-between gap-2 pt-1 border-t border-border/40">
          <span className="text-[11px] text-muted-foreground truncate min-w-0 flex-1">
            {selected ? (
              <>
                <Check className="inline h-3 w-3 text-primary mr-1" />
                <span className="text-foreground/80 font-medium">{selected.title}</span>
              </>
            ) : (
              <span className="opacity-60">Pick one to continue</span>
            )}
          </span>
          <div className="flex gap-1.5 shrink-0">
            <Button size="sm" variant="ghost" onClick={onSkip} disabled={isStale} className="cursor-pointer h-7 px-2">
              Skip
            </Button>
            <Button
              size="sm"
              onClick={handleUse}
              disabled={useDisabled}
              data-testid="picker-clip-use"
              className="cursor-pointer h-7"
            >
              Use
            </Button>
          </div>
        </div>
      </div>
      <ClipPreviewDialog clip={previewClip} onClose={() => setPreviewClip(null)} />
      {!isStale && (
        <AssetBrowserDialog
          open={browseOpen}
          onOpenChange={setBrowseOpen}
          pickerType="clip"
          onConfirm={onSelect}
          onUploaded={(asset) => {
            const clip = brandAssetToClipItem(asset);
            setExtraClips((prev) => (prev.some((c) => c.id === clip.id) ? prev : [...prev, clip]));
            setSelectedId(clip.id);
          }}
          onClipResolved={(clip) => {
            setExtraClips((prev) => (prev.some((c) => c.id === clip.id) ? prev : [...prev, clip]));
            setSelectedId(clip.id);
          }}
        />
      )}
    </>
  );
}

function ClipTile({
  clip,
  selected,
  isTopMatch,
  onSelect,
  onPreview,
}: {
  clip: ClipItem;
  selected: boolean;
  isTopMatch: boolean;
  onSelect: () => void;
  onPreview: () => void;
}) {
  const [errored, setErrored] = useState(false);
  const [hovering, setHovering] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const moodLabel = clip.moods?.split(",")[0]?.trim();
  const hasImg = clip.thumbnail_url && !errored;

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (hovering) {
      v.currentTime = 0;
      v.play().catch(() => {});
    } else {
      v.pause();
    }
  }, [hovering]);

  return (
    <div
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      className={cn(
        "group relative aspect-[16/13] rounded-lg overflow-hidden border-2 transition-all bg-black/5 dark:bg-white/5",
        selected ? "border-primary ring-4 ring-primary/30" : "border-transparent hover:border-border/80",
      )}
    >
      <button
        type="button"
        onClick={onSelect}
        data-testid={`picker-clip-${clip.id}`}
        title={clip.title}
        className="absolute inset-0 cursor-pointer text-left"
      >
        {hasImg ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={clip.thumbnail_url}
              alt=""
              role="presentation"
              aria-hidden="true"
              className="absolute inset-0 w-full h-full object-cover blur-2xl scale-110 opacity-60"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={clip.thumbnail_url}
              alt={clip.title}
              loading="lazy"
              className={cn("relative z-[1] w-full h-full object-contain transition-opacity", hovering && "opacity-0")}
              onError={() => setErrored(true)}
            />
          </>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
            <Clapperboard className="h-5 w-5" />
          </div>
        )}
        {hovering && clip.video_url && (
          <video
            ref={videoRef}
            src={clip.video_url}
            poster={clip.thumbnail_url}
            muted
            loop
            playsInline
            preload="metadata"
            className="absolute inset-0 z-[2] w-full h-full object-contain pointer-events-none"
          />
        )}
        <div className="absolute inset-x-0 bottom-0 z-[3] bg-gradient-to-t from-black/90 via-black/40 to-transparent p-1.5">
          <p className="text-[11px] font-medium text-white truncate">{clip.title}</p>
          {moodLabel && <p className="text-[9px] text-white/70 truncate capitalize">{moodLabel}</p>}
        </div>
      </button>
      {clip.duration_secs != null && (
        <div className="absolute top-1 left-1 z-[4] flex items-center gap-1 rounded bg-black/70 backdrop-blur-sm px-1.5 py-0.5 text-[9px] text-white pointer-events-none">
          {clip.duration_secs.toFixed(1)}s
        </div>
      )}
      {isTopMatch && (
        <div className="absolute top-1 right-1 z-[4] flex items-center gap-0.5 rounded-full bg-amber-500 px-1.5 py-0.5 text-[9px] font-semibold text-white shadow pointer-events-none">
          <Sparkles className="h-2.5 w-2.5" />
          Top
        </div>
      )}
      {selected && !isTopMatch && (
        <div className="absolute top-1 right-1 z-[4] flex h-5 w-5 items-center justify-center rounded-full bg-primary text-white shadow pointer-events-none">
          <Check className="h-3 w-3" strokeWidth={3} />
        </div>
      )}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onPreview();
        }}
        aria-label="Open fullscreen preview"
        title="Open fullscreen preview"
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[5] h-11 w-11 rounded-full bg-black/55 backdrop-blur-sm flex items-center justify-center text-white opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity cursor-pointer hover:bg-black/75"
      >
        <Play className="h-4 w-4 fill-current ml-0.5" />
      </button>
    </div>
  );
}

function ClipPreviewDialog({ clip, onClose }: { clip: ClipItem | null; onClose: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    if (clip && videoRef.current) videoRef.current.play().catch(() => {});
  }, [clip]);

  return (
    <Dialog open={clip != null} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-3xl p-0 overflow-hidden bg-black border-0 gap-0 sm:max-w-3xl">
        <DialogTitle className="sr-only">{clip?.title ?? "Clip preview"}</DialogTitle>
        {clip && (
          <div className="flex flex-col">
            <div className="relative w-full bg-black flex items-center justify-center overflow-hidden h-[70vh]">
              {clip.thumbnail_url && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={clip.thumbnail_url}
                  alt=""
                  role="presentation"
                  aria-hidden="true"
                  className="absolute inset-0 w-full h-full object-cover blur-3xl scale-125 opacity-50"
                />
              )}
              {clip.video_url ? (
                <video
                  ref={videoRef}
                  src={clip.video_url}
                  poster={clip.thumbnail_url}
                  controls
                  autoPlay
                  loop
                  playsInline
                  className="show-controls relative z-[1] max-h-full max-w-full w-auto h-auto object-contain"
                />
              ) : clip.thumbnail_url ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={clip.thumbnail_url}
                  alt={clip.title}
                  className="relative z-[1] max-h-full max-w-full w-auto h-auto object-contain"
                />
              ) : null}
            </div>
            <div className="flex items-center gap-2 px-4 py-3 bg-background">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium truncate">{clip.title}</p>
                <p className="text-[11px] text-muted-foreground truncate capitalize">
                  {clip.moods?.split(",")[0]?.trim()}
                  {clip.duration_secs ? ` · ${clip.duration_secs.toFixed(1)}s` : ""}
                </p>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
