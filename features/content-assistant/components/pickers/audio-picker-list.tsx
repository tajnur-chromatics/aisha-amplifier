"use client";

import { Check, LayoutGrid, Music, Pause, Play, Plus } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { useBrandContext } from "@/context/brand-context";
import { brandAssetToAssetItem } from "@/features/content-assistant/utils/clip-mappers";
import { UploadDialog } from "@/features/product-studio/components/upload-dialog";
import { AssetType } from "@/features/product-studio/types";
import { cn } from "@/lib/utils";
import type { AssetItem, AssetPickerData, ChatMention } from "@/types/reel-wizard";
import { AssetBrowserDialog } from "./asset-browser-dialog";
import { PickerHeader } from "./picker-header";

interface AudioPickerListProps {
  data: AssetPickerData;
  isStale?: boolean;
  preselectedId?: number | null;
  onSelect: (mention: ChatMention) => void;
  onSkip: () => void;
}

export function AudioPickerList({ data, isStale, preselectedId, onSelect, onSkip }: AudioPickerListProps) {
  const { selectedBrand } = useBrandContext();
  const brandId = selectedBrand?.brandId ?? 0;
  const [selectedId, setSelectedId] = useState<number | null>(preselectedId ?? null);
  const [playingId, setPlayingId] = useState<number | null>(null);
  const [browseOpen, setBrowseOpen] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  // Locally-uploaded tracks appended after the agent's static suggestions so
  // a fresh upload appears in the list immediately (no agent round-trip).
  const [extraAssets, setExtraAssets] = useState<AssetItem[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const items = useMemo(() => {
    const base = data?.assets ?? [];
    if (extraAssets.length === 0) return base;
    const seen = new Set(base.map((a) => a.id));
    return [...base, ...extraAssets.filter((a) => !seen.has(a.id))];
  }, [data?.assets, extraAssets]);
  const canUpload = !isStale && brandId > 0;

  // Auto-select when only one option exists.
  useEffect(() => {
    if (items.length === 1 && selectedId == null) setSelectedId(items[0].id);
  }, [items, selectedId]);

  useEffect(
    () => () => {
      audioRef.current?.pause();
      audioRef.current = null;
    },
    [],
  );

  if (items.length === 0 && !canUpload) return null;

  const selected = items.find((a) => a.id === selectedId);
  const useDisabled = isStale || !selected;

  function handlePlay(item: AssetItem) {
    if (playingId === item.id) {
      audioRef.current?.pause();
      setPlayingId(null);
      return;
    }
    audioRef.current?.pause();
    const url = item.original_url || item.thumbnail_url;
    if (!url) return;
    const a = new Audio(url);
    audioRef.current = a;
    a.addEventListener("ended", () => setPlayingId(null), { once: true });
    a.play()
      .then(() => setPlayingId(item.id))
      .catch(() => setPlayingId(null));
  }

  function handleUse() {
    if (!selected) return;
    audioRef.current?.pause();
    setPlayingId(null);
    onSelect({
      id: selected.id,
      kind: "audio",
      clip_source: "brand_asset",
      label: selected.label || selected.title || selected.product_name || `Audio #${selected.id}`,
    });
  }

  return (
    <div
      data-testid="picker-audio"
      className={cn(
        "rounded-xl border border-border bg-card/40 p-3 flex flex-col gap-3 w-full max-w-[560px]",
        isStale && "opacity-60 pointer-events-none grayscale",
      )}
    >
      <PickerHeader
        icon={<Music className="h-3.5 w-3.5 text-pink-500" />}
        title="Music"
        meta={`${items.length} ${items.length === 1 ? "track" : "tracks"}`}
        isStale={isStale}
      />
      {items.length === 1 && (
        <p className="text-[11px] text-muted-foreground -mt-1">
          Auto-selected — only one track available. Hit Use to confirm.
        </p>
      )}
      {items.length === 0 && canUpload && (
        <p className="text-[11px] text-muted-foreground -mt-1">No music yet. Upload your first track to use it here.</p>
      )}
      <div className="flex flex-col gap-1.5">
        {canUpload && (
          <button
            type="button"
            onClick={() => setUploadOpen(true)}
            data-testid="picker-audio-upload"
            className="group flex items-center gap-2 rounded-lg border-2 border-dashed border-border hover:border-primary/60 hover:bg-primary/5 transition-colors px-2.5 py-2 cursor-pointer text-muted-foreground hover:text-primary"
          >
            <span className="h-8 w-8 shrink-0 rounded-full bg-muted/70 dark:bg-white/[0.06] group-hover:bg-primary/10 flex items-center justify-center transition-colors">
              <Plus className="h-4 w-4" />
            </span>
            <span className="text-sm font-medium">Upload music</span>
          </button>
        )}
        {items.map((item) => {
          const label = item.label || item.title || item.product_name || `Audio #${item.id}`;
          const isSel = selectedId === item.id;
          const isPlaying = playingId === item.id;
          return (
            <div
              key={item.id}
              data-testid={`picker-audio-${item.id}`}
              className={cn(
                "flex items-center gap-2 rounded-lg border-2 px-2.5 py-2 transition-all",
                isSel
                  ? "border-primary bg-primary/5 ring-1 ring-primary/30"
                  : "border-transparent bg-muted/40 hover:bg-muted/70",
              )}
            >
              <button
                type="button"
                onClick={() => handlePlay(item)}
                title={isPlaying ? "Pause" : "Play preview"}
                className={cn(
                  "h-8 w-8 shrink-0 rounded-full flex items-center justify-center transition-colors cursor-pointer",
                  isPlaying ? "bg-pink-500 text-white" : "bg-pink-500/10 text-pink-600 hover:bg-pink-500/20",
                )}
              >
                {isPlaying ? (
                  <Pause className="h-3.5 w-3.5 fill-current" />
                ) : (
                  <Play className="h-3.5 w-3.5 fill-current" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setSelectedId(item.id)}
                className="flex-1 text-left flex items-center gap-2 min-w-0 cursor-pointer"
              >
                <span className="flex-1 truncate text-sm">{label}</span>
                {isSel && (
                  <span className="flex h-4 w-4 items-center justify-center rounded-full bg-primary text-white shrink-0">
                    <Check className="h-2.5 w-2.5" strokeWidth={3} />
                  </span>
                )}
              </button>
            </div>
          );
        })}
      </div>
      <div className="flex items-center justify-between gap-2 pt-1 border-t border-border/40">
        <span className="text-[11px] text-muted-foreground truncate min-w-0 flex-1">
          {selected ? (
            <>
              <Check className="inline h-3 w-3 text-primary mr-1" />
              <span className="text-foreground/80 font-medium">
                {selected.label || selected.title || selected.product_name}
              </span>
            </>
          ) : (
            <span className="opacity-60">Pick one or skip</span>
          )}
        </span>
        <div className="flex gap-1.5 shrink-0">
          {!isStale && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setBrowseOpen(true)}
              className="cursor-pointer h-7 px-2 text-primary hover:text-primary"
              data-testid="picker-audio-browse"
            >
              <LayoutGrid className="h-3 w-3 mr-1" />
              Browse all
            </Button>
          )}
          <Button size="sm" variant="ghost" onClick={onSkip} disabled={isStale} className="cursor-pointer h-7 px-2">
            No music
          </Button>
          <Button
            size="sm"
            onClick={handleUse}
            disabled={useDisabled}
            data-testid="picker-audio-use"
            className="cursor-pointer h-7"
          >
            Use
          </Button>
        </div>
      </div>
      {!isStale && (
        <AssetBrowserDialog open={browseOpen} onOpenChange={setBrowseOpen} pickerType="audio" onConfirm={onSelect} />
      )}
      {canUpload && (
        <UploadDialog
          open={uploadOpen}
          onOpenChange={setUploadOpen}
          brandId={brandId}
          initialAssetType={AssetType.Audio}
          onUploaded={(asset) => {
            const item = brandAssetToAssetItem(asset);
            setExtraAssets((prev) => (prev.some((a) => a.id === item.id) ? prev : [...prev, item]));
            setSelectedId(item.id);
          }}
        />
      )}
    </div>
  );
}
