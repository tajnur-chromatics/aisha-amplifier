"use client";

import { useVirtualizer } from "@tanstack/react-virtual";
import {
  CheckCircle2,
  CloudUpload,
  Eye,
  Image as ImageIcon,
  Loader2,
  Music2,
  Pause,
  Play,
  Sparkles,
  Star,
  Upload,
  X,
} from "lucide-react";
import { motion } from "motion/react";
import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import {
  FileListItem,
  MAX_FILE_COUNT,
  UploadDropzone,
  type UploadFile,
  UrlPasteInput,
} from "@/components/common/media-uploader";
import { HoverVideo } from "@/components/hover-video";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { useBrandAssets } from "@/features/product-studio/hooks/use-brand-assets";
import type { BrandAsset } from "@/features/product-studio/types";
import { MediaType as StudioMediaType } from "@/features/product-studio/types";
import {
  useCreateProductWorkbenchAsset,
  useProductWorkbenchAssets,
} from "@/features/product-workbench/hooks/use-product-workbench-asset";
import type { ProductWorkbenchAsset } from "@/features/product-workbench/types";
import { AssetSourceType, MediaType } from "@/features/product-workbench/types";
import { useClips } from "@/hooks/use-clips";
import { cn } from "@/lib/utils";
import { cloudinaryService } from "@/services/cloudinary-service";
import type { Clip, ClipFilters } from "@/types/clip";
import type { PickerMediaType, SlotAsset } from "../types/workbench-slot.types";

type PickerTab = "inspiration" | "workbench" | "brand-dna" | "audio" | "upload";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  workbenchId: number;
  brandId: number;
  selectedUrls: Set<string>;
  mediaTypeFilter: PickerMediaType | PickerMediaType[];
  onSelect: (asset: SlotAsset) => void;
  title?: string;
}

function studioToWorkbenchMediaType(mt: StudioMediaType): MediaType {
  if (mt === StudioMediaType.Video) return MediaType.Video;
  if (mt === StudioMediaType.Audio) return MediaType.Audio;
  return MediaType.Image;
}

function defaultTabFor(types: Set<PickerMediaType>): PickerTab {
  if (types.has("video")) return "inspiration";
  if (types.size === 1 && types.has("audio")) return "audio";
  return "workbench";
}

export function WorkbenchAssetPicker({
  open,
  onOpenChange,
  workbenchId,
  brandId,
  selectedUrls,
  mediaTypeFilter,
  onSelect,
  title,
}: Props) {
  const acceptedTypes = useMemo<Set<PickerMediaType>>(
    () => new Set(Array.isArray(mediaTypeFilter) ? mediaTypeFilter : [mediaTypeFilter]),
    [mediaTypeFilter],
  );
  const [activeTab, setActiveTab] = useState<PickerTab>(defaultTabFor(acceptedTypes));
  const [preview, setPreview] = useState<{
    url: string;
    type: MediaType;
  } | null>(null);

  // Reset to default tab whenever the picker opens with a new accepted-type set
  useEffect(() => {
    if (open) setActiveTab(defaultTabFor(acceptedTypes));
  }, [open, acceptedTypes]);

  const showInspiration = acceptedTypes.has("video");
  const showAudioTab = acceptedTypes.has("audio");
  const showWorkbench = true;
  const showBrandDna = acceptedTypes.has("image") || acceptedTypes.has("video");

  function handleSelect(asset: SlotAsset) {
    onSelect(asset);
  }

  const primaryUploadType: PickerMediaType = acceptedTypes.has("image")
    ? "image"
    : acceptedTypes.has("video")
      ? "video"
      : "audio";

  const { data: workbenchAssets, isLoading: wbLoading } = useProductWorkbenchAssets({
    ProductWorkbenchId: workbenchId,
    PageNumber: 1,
    PageSize: 50,
  });

  const filteredWorkbench = useMemo(
    () =>
      (workbenchAssets ?? []).filter((a) => {
        if (!a.storageUrl) return false;
        if (a.type === MediaType.Image) return acceptedTypes.has("image");
        if (a.type === MediaType.Video) return acceptedTypes.has("video");
        if (a.type === MediaType.Audio) return acceptedTypes.has("audio");
        return false;
      }),
    [workbenchAssets, acceptedTypes],
  );

  const { assets: brandAssets, isLoading: bdLoading } = useBrandAssets({
    brandId,
    pageNumber: 1,
    pageSize: 50,
  });

  const filteredBrand = useMemo(
    () =>
      (brandAssets ?? []).filter((a) => {
        const mt = studioToWorkbenchMediaType(a.mediaType);
        if (mt === MediaType.Image) return acceptedTypes.has("image");
        if (mt === MediaType.Video) return acceptedTypes.has("video");
        return acceptedTypes.has("audio");
      }),
    [brandAssets, acceptedTypes],
  );

  const headerLabel =
    title ??
    (acceptedTypes.size > 1
      ? "Pick a reference"
      : acceptedTypes.has("video")
        ? "Pick a video"
        : acceptedTypes.has("audio")
          ? "Pick an audio track"
          : "Pick an image");

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent
          className="p-0 gap-0 max-w-none w-[97vw] sm:w-[95vw] h-[92vh] flex flex-col overflow-hidden sm:!max-w-7xl"
          data-testid="workbench-asset-picker"
        >
          <div className="flex items-center justify-between px-5 py-3 border-b">
            <div className="flex items-center gap-2 min-w-0">
              <h2 className="text-sm font-semibold truncate">{headerLabel}</h2>
              {selectedUrls.size > 0 && (
                <Badge variant="secondary" className="h-5 px-1.5 text-[10px]">
                  {selectedUrls.size} selected
                </Badge>
              )}
            </div>
            <Button
              size="sm"
              onClick={() => onOpenChange(false)}
              data-testid="picker-done"
              className="cursor-pointer mr-8"
            >
              Done
            </Button>
          </div>

          <div className="flex-1 flex flex-col min-h-0">
            <div role="tablist" aria-label="Asset source" className="flex gap-1 px-5 pt-2 border-b overflow-x-auto">
              {showInspiration && (
                <PickerTabButton
                  active={activeTab === "inspiration"}
                  onClick={() => setActiveTab("inspiration")}
                  icon={<Sparkles className="h-3.5 w-3.5" />}
                  label="Inspiration"
                  testId="picker-tab-inspiration"
                />
              )}
              {showWorkbench && (
                <PickerTabButton
                  active={activeTab === "workbench"}
                  onClick={() => setActiveTab("workbench")}
                  label="Workbench"
                  testId="picker-tab-workbench"
                />
              )}
              {showBrandDna && (
                <PickerTabButton
                  active={activeTab === "brand-dna"}
                  onClick={() => setActiveTab("brand-dna")}
                  label="Brand DNA"
                  testId="picker-tab-brand-dna"
                />
              )}
              {showAudioTab && (
                <PickerTabButton
                  active={activeTab === "audio"}
                  onClick={() => setActiveTab("audio")}
                  icon={<Music2 className="h-3.5 w-3.5" />}
                  label="Audio"
                  testId="picker-tab-audio"
                />
              )}
              <PickerTabButton
                active={activeTab === "upload"}
                onClick={() => setActiveTab("upload")}
                icon={<Upload className="h-3.5 w-3.5" />}
                label="Upload"
                testId="picker-tab-upload"
              />
            </div>

            <div className="flex-1 min-h-0 overflow-hidden">
              {activeTab === "inspiration" && showInspiration && (
                <InspirationPanel
                  selectedUrls={selectedUrls}
                  onSelect={(c) =>
                    handleSelect({
                      url: c.videoUrl ?? "",
                      mediaType: MediaType.Video,
                    })
                  }
                  onPreview={(c) => setPreview({ url: c.videoUrl ?? "", type: MediaType.Video })}
                />
              )}
              {activeTab === "workbench" && showWorkbench && (
                <div className="h-full overflow-y-auto p-4">
                  <AssetGrid
                    isLoading={wbLoading}
                    items={filteredWorkbench}
                    selectedUrls={selectedUrls}
                    getUrl={(a: ProductWorkbenchAsset) => a.storageUrl ?? ""}
                    getKey={(a: ProductWorkbenchAsset) => a.productWorkbenchAssetId}
                    getType={(a: ProductWorkbenchAsset) => a.type}
                    onTap={(a) => a.storageUrl && handleSelect({ url: a.storageUrl, mediaType: a.type })}
                    onPreview={(a) => a.storageUrl && setPreview({ url: a.storageUrl, type: a.type })}
                    emptyLabel="No assets in this workbench yet"
                    onUploadClick={() => setActiveTab("upload")}
                    showUploadTile
                  />
                </div>
              )}
              {activeTab === "brand-dna" && showBrandDna && (
                <div className="h-full overflow-y-auto p-4">
                  <AssetGrid
                    isLoading={bdLoading}
                    items={filteredBrand}
                    selectedUrls={selectedUrls}
                    getUrl={(a: BrandAsset) => a.originalUrl}
                    getKey={(a: BrandAsset) => a.brandAssetId}
                    getType={(a: BrandAsset) => studioToWorkbenchMediaType(a.mediaType)}
                    onTap={(a) =>
                      handleSelect({
                        url: a.originalUrl,
                        mediaType: studioToWorkbenchMediaType(a.mediaType),
                      })
                    }
                    onPreview={(a) =>
                      setPreview({
                        url: a.originalUrl,
                        type: studioToWorkbenchMediaType(a.mediaType),
                      })
                    }
                    emptyLabel="No Brand DNA assets"
                  />
                </div>
              )}
              {activeTab === "audio" && showAudioTab && (
                <div className="h-full overflow-y-auto p-4">
                  <AudioList
                    isLoading={wbLoading}
                    items={(workbenchAssets ?? []).filter((a) => a.type === MediaType.Audio && a.storageUrl)}
                    selectedUrls={selectedUrls}
                    onSelect={(a) =>
                      a.storageUrl &&
                      handleSelect({
                        url: a.storageUrl,
                        mediaType: MediaType.Audio,
                      })
                    }
                    onUploadClick={() => setActiveTab("upload")}
                  />
                </div>
              )}
              {activeTab === "upload" && (
                <PickerUploadPanel
                  workbenchId={workbenchId}
                  acceptedMediaType={primaryUploadType}
                  onUploaded={() => {
                    setActiveTab(primaryUploadType === "audio" ? "audio" : "workbench");
                  }}
                />
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={!!preview} onOpenChange={() => setPreview(null)}>
        <DialogContent
          hideClose
          className="w-[95vw] sm:w-[90vw] h-[85vh] sm:h-[90vh] max-w-none p-0 overflow-hidden bg-black/95 border-none"
        >
          <DialogClose className="absolute top-4 right-4 z-20 cursor-pointer text-white/80 hover:text-white transition-colors">
            <X className="h-5 w-5" />
            <span className="sr-only">Close</span>
          </DialogClose>
          {preview?.type === MediaType.Image ? (
            <div className="relative w-full h-full flex items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={preview.url}
                alt=""
                className="absolute inset-0 w-full h-full object-cover blur-3xl scale-110 opacity-50"
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={preview.url}
                alt="Preview"
                className="relative max-w-full max-h-full object-contain z-10"
                data-testid="asset-preview-image"
              />
            </div>
          ) : preview?.type === MediaType.Video ? (
            <div className="relative w-full h-full flex items-center justify-center">
              <video
                src={preview.url}
                controls
                autoPlay
                muted
                playsInline
                preload="auto"
                className="show-controls relative max-h-[80vh] h-auto w-auto object-contain"
                data-testid="asset-preview-video"
              />
            </div>
          ) : preview?.type === MediaType.Audio ? (
            <div className="relative w-full h-full flex flex-col items-center justify-center gap-6 text-white/90">
              <Music2 className="h-16 w-16 opacity-60" />
              <audio
                src={preview.url}
                controls
                autoPlay
                className="w-[80%] max-w-md"
                data-testid="asset-preview-audio"
              />
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
}

interface AssetGridProps<T> {
  isLoading: boolean;
  items: T[];
  selectedUrls: Set<string>;
  getUrl: (item: T) => string;
  getKey: (item: T) => number | string;
  getType: (item: T) => MediaType;
  onTap: (item: T) => void;
  onPreview: (item: T) => void;
  emptyLabel: string;
  showUploadTile?: boolean;
  onUploadClick?: () => void;
}

interface PickerTabButtonProps {
  active: boolean;
  onClick: () => void;
  label: string;
  icon?: React.ReactNode;
  testId: string;
}

function PickerTabButton({ active, onClick, label, icon, testId }: PickerTabButtonProps) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      data-testid={testId}
      onClick={onClick}
      className={cn(
        "relative px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap cursor-pointer flex items-center gap-1.5",
        active ? "text-foreground" : "text-muted-foreground hover:text-foreground/80",
      )}
    >
      {icon}
      {label}
      {active && (
        <motion.span
          layoutId="picker-tab-indicator"
          className="absolute bottom-0 left-0 right-0 h-0.5 bg-foreground rounded-full"
          transition={{ type: "spring", stiffness: 500, damping: 35 }}
        />
      )}
    </button>
  );
}

function FilterChipRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
      <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/70 shrink-0 pr-1">
        {label}
      </span>
      {children}
    </div>
  );
}

function FilterChipColumn({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/70">{label}</p>
      <div className="flex flex-wrap gap-1.5">{children}</div>
    </div>
  );
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "px-3 py-1 rounded-full text-[11px] font-medium border whitespace-nowrap transition-colors cursor-pointer capitalize",
        active
          ? "bg-primary border-primary text-white"
          : "bg-secondary text-secondary-foreground border-transparent hover:bg-secondary/70 dark:bg-white/10 dark:text-white dark:hover:bg-white/20",
      )}
    >
      {children}
    </button>
  );
}

function AssetGrid<T>({
  isLoading,
  items,
  selectedUrls,
  getUrl,
  getKey,
  getType,
  onTap,
  onPreview,
  emptyLabel,
  showUploadTile,
  onUploadClick,
}: AssetGridProps<T>) {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (items.length === 0 && !showUploadTile) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center gap-2">
        <ImageIcon className="h-8 w-8 text-muted-foreground/40" />
        <p className="text-sm text-muted-foreground">{emptyLabel}</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
      {items.map((item) => {
        const url = getUrl(item);
        const type = getType(item);
        return (
          <AssetTile
            key={getKey(item)}
            url={url}
            type={type}
            isSelected={selectedUrls.has(url)}
            onTap={() => onTap(item)}
            onPreview={() => onPreview(item)}
            testId={`asset-tile-${getKey(item)}`}
          />
        );
      })}
      {showUploadTile && onUploadClick && (
        <button
          type="button"
          onClick={onUploadClick}
          className="aspect-square rounded-xl border border-dashed border-border bg-card hover:border-primary hover:bg-primary/5 transition-colors flex flex-col items-center justify-center gap-2"
          data-testid="picker-grid-upload-tile"
        >
          <CloudUpload className="h-5 w-5 text-muted-foreground" />
          <span className="text-[11px] text-muted-foreground font-medium">Upload</span>
        </button>
      )}
    </div>
  );
}

interface AssetTileProps {
  url: string;
  type: MediaType;
  isSelected: boolean;
  onTap: () => void;
  onPreview: () => void;
  testId: string;
}

function AssetTile({ url, type, isSelected, onTap, onPreview, testId }: AssetTileProps) {
  const isImage = type === MediaType.Image;
  const [loaded, setLoaded] = useState(false);
  const [err, setErr] = useState(false);

  return (
    <div
      data-testid={testId}
      className={cn(
        "relative aspect-square rounded-xl border bg-card overflow-hidden transition-all group",
        isSelected ? "border-primary ring-2 ring-primary/30" : "border-border hover:border-primary/60",
      )}
    >
      <div className="relative bg-muted/50 overflow-hidden h-full flex items-center justify-center">
        {url &&
          !err &&
          (isImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={url}
              alt=""
              className="absolute inset-0 w-full h-full object-cover blur-2xl scale-110 opacity-60"
            />
          ) : (
            <video
              src={url}
              muted
              playsInline
              preload="metadata"
              aria-hidden
              className="absolute inset-0 w-full h-full object-cover blur-2xl scale-110 opacity-60 pointer-events-none"
            />
          ))}

        <button
          type="button"
          onClick={onTap}
          className="relative w-full h-full flex items-center justify-center"
          data-testid={`${testId}-tap`}
        >
          {err ? (
            <ImageIcon className="h-6 w-6 text-muted-foreground/50" />
          ) : isImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={url}
              alt=""
              className={cn(
                "max-w-full max-h-full object-contain transition-opacity",
                loaded ? "opacity-100" : "opacity-0",
              )}
              onLoad={() => setLoaded(true)}
              onError={() => setErr(true)}
            />
          ) : (
            <HoverVideo
              src={`${url}#t=0.1`}
              preload="auto"
              showControls={false}
              videoClassName={cn(
                "max-w-full max-h-full object-contain transition-opacity",
                loaded ? "opacity-100" : "opacity-0",
              )}
              onLoadedData={() => setLoaded(true)}
              onError={() => setErr(true)}
            />
          )}
        </button>

        <Button
          variant="ghost"
          size="icon"
          className="absolute top-1.5 right-1.5 z-20 h-7 w-7 bg-background/80 hover:bg-background backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity"
          onClick={(e) => {
            e.stopPropagation();
            onPreview();
          }}
          data-testid={`preview-${testId}`}
          aria-label="Preview"
        >
          <Eye className="h-3.5 w-3.5" />
        </Button>

        {isSelected && (
          <div className="absolute inset-0 bg-primary/20 flex items-center justify-center pointer-events-none">
            <CheckCircle2 className="h-6 w-6 text-primary" />
          </div>
        )}
      </div>
    </div>
  );
}

interface InspirationPanelProps {
  selectedUrls: Set<string>;
  onSelect: (clip: Clip) => void;
  onPreview: (clip: Clip) => void;
}

// Hardcoded until BE ships /api/Clip/filters
const ROLE_OPTIONS = ["demo", "scene", "source"];
const MOOD_OPTIONS = ["calm", "confident", "excited", "grateful", "happy", "peaceful", "playful", "serious"];

function InspirationPanel({ selectedUrls, onSelect, onPreview }: InspirationPanelProps) {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [contentRole, setContentRole] = useState<string | undefined>();
  const [moods, setMoods] = useState<string[]>([]);
  const [gender, setGender] = useState<"male" | "female" | "any">("any");
  const [pageNumber, setPageNumber] = useState(1);
  const [accumulated, setAccumulated] = useState<Clip[]>([]);
  const PAGE_SIZE = 24;
  // Sliding window: keep at most this many pages in memory (current + N-1
  // previous). Older pages drop off as user clicks Show More.
  const KEEP_PAGES = 2;

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(t);
  }, [search]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setPageNumber(1);
    setAccumulated([]);
  }, [debouncedSearch, contentRole, moods, gender]);

  const filters: ClipFilters = {
    search: debouncedSearch || undefined,
    contentRole,
    moods: moods.length ? moods : undefined,
    gender,
    pageNumber,
    pageSize: PAGE_SIZE,
  };

  const { data: pageClips, pagination, isLoading, isFetching, isPlaceholderData } = useClips(filters);

  // Index of the first newly-loaded clip after Show More (used to auto-scroll)
  const [scrollToClipIndex, setScrollToClipIndex] = useState<number | null>(null);

  // Accumulate pages
  useEffect(() => {
    // Don't merge stale data while a new query (after filter change) is loading
    if (isPlaceholderData) return;
    if (!pageClips.length) {
      if (pageNumber === 1) setAccumulated([]);
      return;
    }
    if (pageNumber === 1) {
      setAccumulated(pageClips);
    } else {
      setAccumulated((prev) => {
        const seen = new Set(prev.map((c) => c.clipId));
        const additions = pageClips.filter((c) => !seen.has(c.clipId));
        if (!additions.length) return prev;
        const merged = [...prev, ...additions];
        // Cap to last N pages worth of clips (sliding window)
        const cap = KEEP_PAGES * PAGE_SIZE;
        const next = merged.length > cap ? merged.slice(merged.length - cap) : merged;
        // First new clip's final position in the (possibly trimmed) array
        setScrollToClipIndex(next.length - additions.length);
        return next;
      });
    }
  }, [pageClips, pageNumber, isPlaceholderData]);

  // Hide stale data while filters are reloading
  const clips = isPlaceholderData && pageNumber === 1 ? [] : accumulated;
  const hasMore = pagination ? pageNumber < pagination.totalPages : false;

  const roleOptions = ROLE_OPTIONS;
  const moodOptions = MOOD_OPTIONS;

  const activeFilterCount =
    (contentRole ? 1 : 0) + moods.length + (gender !== "any" ? 1 : 0) + (debouncedSearch ? 1 : 0);

  function clearAll() {
    setSearch("");
    setDebouncedSearch("");
    setContentRole(undefined);
    setMoods([]);
    setGender("any");
  }

  function toggleMood(m: string) {
    setMoods((prev) => (prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m]));
  }

  const filterSidebar = (
    <div className="flex flex-col gap-5 p-4">
      <div>
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search clips..."
          className="h-8 text-sm"
          data-testid="inspiration-search"
        />
      </div>

      {roleOptions.length > 0 && (
        <FilterChipColumn label="Role">
          {roleOptions.map((r) => (
            <FilterChip
              key={r}
              active={contentRole === r}
              onClick={() => setContentRole((prev) => (prev === r ? undefined : r))}
            >
              {r}
            </FilterChip>
          ))}
        </FilterChipColumn>
      )}

      {moodOptions.length > 0 && (
        <FilterChipColumn label="Mood">
          {moodOptions.map((m) => (
            <FilterChip key={m} active={moods.includes(m)} onClick={() => toggleMood(m)}>
              {m}
            </FilterChip>
          ))}
        </FilterChipColumn>
      )}

      <FilterChipColumn label="Gender">
        {(["any", "male", "female"] as const).map((g) => (
          <FilterChip key={g} active={gender === g} onClick={() => setGender(g)}>
            {g}
          </FilterChip>
        ))}
      </FilterChipColumn>

      {activeFilterCount > 0 && (
        <Button
          variant="ghost"
          size="sm"
          onClick={clearAll}
          className="h-8 text-xs cursor-pointer self-start"
          data-testid="inspiration-clear"
        >
          Clear {activeFilterCount > 1 ? "filters" : "filter"} ({activeFilterCount})
        </Button>
      )}
    </div>
  );

  return (
    <div className="flex h-full min-h-0">
      <aside className="hidden md:flex flex-col w-56 lg:w-64 shrink-0 border-r bg-muted/20 overflow-y-auto">
        {filterSidebar}
      </aside>

      {/* Mobile: filters collapse into a horizontal scroll bar at top */}
      <div className="flex flex-col flex-1 min-w-0 min-h-0">
        <div className="md:hidden px-4 pt-3 pb-2 space-y-2 border-b bg-muted/30">
          <div className="flex items-center gap-2">
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search clips..."
              className="h-8 text-sm"
              data-testid="inspiration-search-mobile"
            />
            {activeFilterCount > 0 && (
              <Button variant="ghost" size="sm" onClick={clearAll} className="h-8 text-xs shrink-0 cursor-pointer">
                Clear ({activeFilterCount})
              </Button>
            )}
          </div>
          {roleOptions.length > 0 && (
            <FilterChipRow label="Role">
              {roleOptions.map((r) => (
                <FilterChip
                  key={r}
                  active={contentRole === r}
                  onClick={() => setContentRole((prev) => (prev === r ? undefined : r))}
                >
                  {r}
                </FilterChip>
              ))}
            </FilterChipRow>
          )}
          {moodOptions.length > 0 && (
            <FilterChipRow label="Mood">
              {moodOptions.map((m) => (
                <FilterChip key={m} active={moods.includes(m)} onClick={() => toggleMood(m)}>
                  {m}
                </FilterChip>
              ))}
            </FilterChipRow>
          )}
          <FilterChipRow label="Gender">
            {(["any", "male", "female"] as const).map((g) => (
              <FilterChip key={g} active={gender === g} onClick={() => setGender(g)}>
                {g}
              </FilterChip>
            ))}
          </FilterChipRow>
        </div>

        <ClipVirtualGrid
          clips={clips}
          selectedUrls={selectedUrls}
          onSelect={onSelect}
          onPreview={onPreview}
          hasMore={hasMore}
          isInitialLoading={(isLoading || (isFetching && isPlaceholderData)) && pageNumber === 1}
          isFetchingMore={isFetching && pageNumber > 1}
          emptyState={
            <div className="flex flex-col items-center justify-center py-12 text-center gap-2">
              <Sparkles className="h-8 w-8 text-muted-foreground/40" />
              <p className="text-sm text-muted-foreground">No clips match your filters</p>
              {activeFilterCount > 0 && (
                <Button variant="ghost" size="sm" onClick={clearAll} className="mt-1 cursor-pointer">
                  Clear {activeFilterCount > 1 ? "filters" : "filter"}
                </Button>
              )}
            </div>
          }
          onLoadMore={() => setPageNumber((p) => p + 1)}
          scrollToClipIndex={scrollToClipIndex}
          onScrollHandled={() => setScrollToClipIndex(null)}
        />
      </div>
    </div>
  );
}

interface ClipVirtualGridProps {
  clips: Clip[];
  selectedUrls: Set<string>;
  onSelect: (clip: Clip) => void;
  onPreview: (clip: Clip) => void;
  hasMore: boolean;
  isInitialLoading: boolean;
  isFetchingMore: boolean;
  emptyState: React.ReactNode;
  onLoadMore: () => void;
  scrollToClipIndex: number | null;
  onScrollHandled: () => void;
}

function ClipVirtualGrid({
  clips,
  selectedUrls,
  onSelect,
  onPreview,
  hasMore,
  isInitialLoading,
  isFetchingMore,
  emptyState,
  onLoadMore,
  scrollToClipIndex,
  onScrollHandled,
}: ClipVirtualGridProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [containerWidth, setContainerWidth] = useState(0);

  useEffect(() => {
    if (!scrollRef.current) return;
    const el = scrollRef.current;
    setContainerWidth(el.clientWidth);
    const ro = new ResizeObserver(([entry]) => {
      setContainerWidth(entry.contentRect.width);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const cols = containerWidth < 640 ? 2 : containerWidth < 1024 ? 3 : 4;
  const GAP = 16;
  const PAD = 16;
  const itemWidth = containerWidth > 0 ? Math.floor((containerWidth - PAD * 2 - GAP * (cols - 1)) / cols) : 200;
  const rowHeight = itemWidth + GAP;
  const rowCount = Math.ceil(clips.length / cols);

  const virtualizer = useVirtualizer({
    count: rowCount,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => rowHeight,
    overscan: 2,
  });

  const items = virtualizer.getVirtualItems();

  // Scroll to first newly-loaded clip after Show More
  useEffect(() => {
    if (scrollToClipIndex == null) return;
    const targetRow = Math.floor(scrollToClipIndex / cols);
    virtualizer.scrollToIndex(targetRow, {
      align: "start",
      behavior: "smooth",
    });
    onScrollHandled();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scrollToClipIndex, cols]);

  return (
    <div ref={scrollRef} className="flex-1 min-h-0 overflow-y-auto p-4" data-testid="inspiration-scroll">
      {isInitialLoading ? (
        <ClipGridSkeleton cols={cols} itemWidth={itemWidth} rows={3} />
      ) : clips.length === 0 ? (
        emptyState
      ) : (
        <>
          <div
            style={{
              height: virtualizer.getTotalSize(),
              position: "relative",
              width: "100%",
            }}
          >
            {items.map((virtualRow) => {
              const startIdx = virtualRow.index * cols;
              const rowClips = clips.slice(startIdx, startIdx + cols);
              return (
                <div
                  key={virtualRow.key}
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    width: "100%",
                    height: virtualRow.size,
                    transform: `translateY(${virtualRow.start}px)`,
                  }}
                  className="flex gap-4"
                >
                  {rowClips.map((c) => (
                    <div key={c.clipId} style={{ width: itemWidth }}>
                      <ClipTile
                        clip={c}
                        isSelected={c.videoUrl ? selectedUrls.has(c.videoUrl) : false}
                        onTap={() => onSelect(c)}
                        onPreview={() => onPreview(c)}
                      />
                    </div>
                  ))}
                </div>
              );
            })}
          </div>

          {hasMore && (
            <div className="flex justify-center pt-6 pb-2">
              <Button
                variant="outline"
                size="sm"
                onClick={onLoadMore}
                disabled={isFetchingMore}
                data-testid="inspiration-load-more"
                className="cursor-pointer gap-2 min-w-32"
              >
                {isFetchingMore ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Loading...
                  </>
                ) : (
                  "Show more"
                )}
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

interface ClipGridSkeletonProps {
  cols: number;
  itemWidth: number;
  rows: number;
}

function ClipGridSkeleton({ cols, itemWidth, rows }: ClipGridSkeletonProps) {
  return (
    <div className="space-y-4">
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="flex gap-4">
          {Array.from({ length: cols }).map((_, c) => (
            <div
              key={c}
              style={{ width: itemWidth, height: itemWidth }}
              className="rounded-xl bg-muted-foreground/20 dark:bg-white/10 animate-pulse"
            />
          ))}
        </div>
      ))}
    </div>
  );
}

interface ClipTileProps {
  clip: Clip;
  isSelected: boolean;
  onTap: () => void;
  onPreview: () => void;
}

const ClipTile = memo(function ClipTile({ clip, isSelected, onTap, onPreview }: ClipTileProps) {
  const isTop = (clip.matchScore ?? 0) >= 4;
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [hovering, setHovering] = useState(false);
  const [hasMountedVideo, setHasMountedVideo] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [thumbErr, setThumbErr] = useState(false);
  const [thumbLoaded, setThumbLoaded] = useState(false);

  function handleEnter() {
    setHovering(true);
    setHasMountedVideo(true);
  }
  function handleLeave() {
    setHovering(false);
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
  }

  // Drive play() from an effect so the <video> exists before we call play()
  useEffect(() => {
    if (!hovering || !hasMountedVideo) return;
    const v = videoRef.current;
    if (!v) return;
    const tryPlay = () => v.play().catch(() => {});
    tryPlay();
    v.addEventListener("canplay", tryPlay);
    return () => v.removeEventListener("canplay", tryPlay);
  }, [hovering, hasMountedVideo]);

  return (
    <div
      data-testid={`clip-tile-${clip.clipId}`}
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      className={cn(
        "relative aspect-square rounded-xl bg-card transition-shadow group cursor-pointer ring-1",
        isSelected ? "ring-2 ring-primary" : "ring-border hover:ring-primary/60",
      )}
    >
      <button
        type="button"
        onClick={onTap}
        className="absolute inset-0 w-full h-full rounded-xl overflow-hidden cursor-pointer"
        aria-label={`Select clip: ${clip.title}`}
      >
        {/* Thumbnail skeleton until image loads */}
        {!thumbLoaded && !thumbErr && clip.thumbnailUrl && (
          <div className="absolute inset-0 bg-muted-foreground/15 dark:bg-white/10 animate-pulse" />
        )}
        {clip.thumbnailUrl && !thumbErr && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={clip.thumbnailUrl}
            alt=""
            loading="lazy"
            decoding="async"
            className={cn(
              "absolute inset-0 w-full h-full object-cover transition-opacity",
              thumbLoaded ? "opacity-100" : "opacity-0",
              hovering && videoReady ? "opacity-0" : "",
            )}
            onLoad={() => setThumbLoaded(true)}
            onError={() => setThumbErr(true)}
          />
        )}
        {(!clip.thumbnailUrl || thumbErr) && (
          <div className="absolute inset-0 flex items-center justify-center bg-muted">
            <ImageIcon className="h-6 w-6 text-muted-foreground/40" />
          </div>
        )}
        {hasMountedVideo && (
          <video
            ref={videoRef}
            src={`${clip.videoUrl}#t=0.1`}
            muted
            loop
            playsInline
            preload="auto"
            onPlaying={() => setVideoReady(true)}
            onLoadedData={() => setVideoReady(true)}
            className={cn(
              "absolute inset-0 w-full h-full object-cover transition-opacity",
              hovering && videoReady ? "opacity-100" : "opacity-0",
            )}
          />
        )}
        {hovering && hasMountedVideo && !videoReady && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none bg-black/30">
            <Loader2 className="h-6 w-6 animate-spin text-white/90" />
          </div>
        )}
        <div
          className={cn(
            "absolute inset-0 flex items-center justify-center pointer-events-none transition-opacity",
            hovering ? "opacity-0" : "opacity-100",
          )}
        >
          <div className="h-10 w-10 rounded-full bg-black/50 flex items-center justify-center">
            <Play className="h-5 w-5 text-white fill-white ml-0.5" />
          </div>
        </div>
      </button>

      <div className="absolute inset-x-0 bottom-0 p-2 rounded-b-xl bg-gradient-to-t from-black/80 to-transparent pointer-events-none">
        <p className="text-[11px] font-medium text-white line-clamp-1">{clip.title}</p>
        <div className="flex items-center gap-1 mt-0.5">
          {clip.durationSecs != null && (
            <span className="text-[9px] text-white/80 font-mono">{Math.round(clip.durationSecs)}s</span>
          )}
          {clip.contentRole && (
            <Badge variant="secondary" className="h-4 px-1 text-[9px] bg-white/15 text-white border-0">
              {clip.contentRole}
            </Badge>
          )}
        </div>
      </div>

      {isTop && (
        <Badge
          variant="default"
          className="absolute top-1.5 left-1.5 z-10 h-5 px-1.5 text-[9px] gap-0.5 bg-amber-500 hover:bg-amber-500 text-black border-0"
        >
          <Star className="h-2.5 w-2.5 fill-current" />
          Top
        </Badge>
      )}

      <Button
        variant="ghost"
        size="icon"
        className="absolute top-1.5 right-1.5 z-20 h-7 w-7 bg-background/80 hover:bg-background backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
        onClick={(e) => {
          e.stopPropagation();
          onPreview();
        }}
        aria-label="Preview"
      >
        <Eye className="h-3.5 w-3.5" />
      </Button>

      {isSelected && (
        <div className="absolute inset-0 bg-primary/20 rounded-xl flex items-center justify-center pointer-events-none">
          <CheckCircle2 className="h-6 w-6 text-primary" />
        </div>
      )}
    </div>
  );
});

interface AudioListProps {
  isLoading: boolean;
  items: ProductWorkbenchAsset[];
  selectedUrls: Set<string>;
  onSelect: (asset: ProductWorkbenchAsset) => void;
  onUploadClick: () => void;
}

function AudioList({ isLoading, items, selectedUrls, onSelect, onUploadClick }: AudioListProps) {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center gap-3">
        <Music2 className="h-8 w-8 text-muted-foreground/40" />
        <p className="text-sm text-muted-foreground">No audio uploaded yet</p>
        <Button onClick={onUploadClick} size="sm" variant="outline" className="gap-1.5">
          <Upload className="h-3.5 w-3.5" />
          Upload audio
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {items.map((a) => (
        <AudioRow
          key={a.productWorkbenchAssetId}
          asset={a}
          isSelected={!!a.storageUrl && selectedUrls.has(a.storageUrl)}
          onSelect={() => onSelect(a)}
        />
      ))}
      <Button onClick={onUploadClick} variant="outline" size="sm" className="mt-2 gap-1.5 self-start">
        <Upload className="h-3.5 w-3.5" />
        Upload more
      </Button>
    </div>
  );
}

function AudioRow({
  asset,
  isSelected,
  onSelect,
}: {
  asset: ProductWorkbenchAsset;
  isSelected: boolean;
  onSelect: () => void;
}) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);

  function toggle(e: React.MouseEvent) {
    e.stopPropagation();
    const el = audioRef.current;
    if (!el) return;
    if (playing) {
      el.pause();
    } else {
      void el.play();
    }
  }

  return (
    <div
      data-testid={`audio-row-${asset.productWorkbenchAssetId}`}
      className={cn(
        "flex items-center gap-3 px-3 py-2.5 rounded-xl border bg-card transition-all",
        isSelected ? "border-primary ring-2 ring-primary/30" : "border-border hover:border-primary/60",
      )}
    >
      <Button
        type="button"
        variant="secondary"
        size="icon"
        className="h-9 w-9 shrink-0 rounded-full"
        onClick={toggle}
        aria-label={playing ? "Pause" : "Play"}
      >
        {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 ml-0.5" />}
      </Button>
      <button
        type="button"
        onClick={onSelect}
        className="flex-1 min-w-0 text-left"
        data-testid={`audio-row-select-${asset.productWorkbenchAssetId}`}
        aria-label={`Select audio ${asset.productWorkbenchAssetId}`}
      >
        <p className="text-sm font-medium truncate">Audio #{asset.productWorkbenchAssetId}</p>
      </button>
      <audio
        ref={audioRef}
        src={asset.storageUrl ?? undefined}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        preload="none"
      />
      {isSelected && <CheckCircle2 className="h-5 w-5 text-primary shrink-0" />}
    </div>
  );
}

interface PickerUploadPanelProps {
  workbenchId: number;
  acceptedMediaType: PickerMediaType;
  onUploaded: () => void;
}

function PickerUploadPanel({ workbenchId, acceptedMediaType, onUploaded }: PickerUploadPanelProps) {
  const createAsset = useCreateProductWorkbenchAsset();
  const [files, setFiles] = useState<UploadFile[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [activeMode, setActiveMode] = useState<"upload" | "url">("upload");

  const uploadFiles = files.filter((f) => f.file);
  const urlFiles = files.filter((f) => f.url && !f.file);
  const pendingCount = files.filter((f) => f.status === "pending").length;
  const doneCount = files.filter((f) => f.status === "done").length;
  const canUpload = pendingCount > 0 && !isUploading;
  const hasUrlItems = urlFiles.length > 0;

  const handleFilesAdded = useCallback(
    (
      newFiles: Array<{
        file: File;
        preview: string;
        mediaType: "image" | "video" | "audio";
      }>,
    ) => {
      setFiles((prev) => {
        const remaining = MAX_FILE_COUNT - prev.length;
        if (remaining <= 0) return prev;
        const toAdd = newFiles.slice(0, remaining).map((f) => ({
          id: crypto.randomUUID(),
          file: f.file,
          preview: f.preview,
          status: "pending" as const,
          mediaType: f.mediaType,
        }));
        return [...prev, ...toAdd];
      });
    },
    [],
  );

  const handleUrlAdded = useCallback(
    (item: { id: string; url: string; preview: string; mediaType: "image" | "video" | "audio" }) => {
      setFiles((prev) => {
        if (prev.length >= MAX_FILE_COUNT) return prev;
        return [
          ...prev,
          {
            id: item.id,
            url: item.url,
            preview: item.preview,
            status: "done" as const,
            uploadedUrl: item.url,
            mediaType: item.mediaType,
          },
        ];
      });
    },
    [],
  );

  const handleRemoveFile = useCallback((id: string) => {
    setFiles((prev) => {
      const file = prev.find((f) => f.id === id);
      if (file?.preview.startsWith("blob:")) {
        URL.revokeObjectURL(file.preview);
      }
      return prev.filter((f) => f.id !== id);
    });
  }, []);

  async function persistAssets(items: Array<{ url: string; mediaType: "image" | "video" | "audio" }>) {
    for (const { url, mediaType } of items) {
      const type = mediaType === "video" ? MediaType.Video : mediaType === "audio" ? MediaType.Audio : MediaType.Image;
      await createAsset.mutateAsync({
        type,
        storageUrl: url,
        assetSource: AssetSourceType.Upload,
        productWorkbenchId: workbenchId,
      });
    }
  }

  async function handleUpload() {
    if (pendingCount === 0) return;
    setIsUploading(true);
    const updated = [...files];
    for (let i = 0; i < updated.length; i++) {
      const f = updated[i];
      if (f.status !== "pending" || !f.file) continue;
      updated[i] = { ...f, status: "uploading" };
      setFiles([...updated]);
      try {
        const uploadedUrl = await cloudinaryService.uploadToCloudinary(f.file);
        updated[i] = { ...f, status: "done", uploadedUrl };
      } catch (err) {
        const message = err instanceof Error ? err.message : "Upload failed";
        updated[i] = { ...f, status: "error", error: message };
      }
      setFiles([...updated]);
    }
    setIsUploading(false);

    const successful = updated
      .filter((f) => f.status === "done" && f.uploadedUrl)
      .map((f) => ({ url: f.uploadedUrl!, mediaType: f.mediaType }));

    if (successful.length === 0) return;
    try {
      await persistAssets(successful);
      toast.success(`Uploaded ${successful.length} file(s)`);
      setFiles([]);
      onUploaded();
    } catch {
      toast.error("Some assets failed to attach to the workbench.");
    } finally {
      updated.forEach((f) => {
        if (f.preview.startsWith("blob:")) URL.revokeObjectURL(f.preview);
      });
    }
  }

  async function handleUrlDone() {
    if (isUploading) return;
    const successful = files
      .filter((f) => f.status === "done" && f.uploadedUrl)
      .map((f) => ({ url: f.uploadedUrl!, mediaType: f.mediaType }));
    if (successful.length === 0) return;
    setIsUploading(true);
    try {
      await persistAssets(successful);
      toast.success(`Added ${successful.length} URL${successful.length === 1 ? "" : "s"}`);
      setFiles([]);
      onUploaded();
    } catch {
      toast.error("Failed to attach URLs to the workbench.");
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <div className="h-full flex flex-col min-h-0">
      <div className="flex items-center gap-1 px-5 pt-2 border-b">
        {(["upload", "url"] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setActiveMode(m)}
            className={cn(
              "px-3 py-2 text-xs font-medium relative cursor-pointer flex items-center gap-1.5",
              activeMode === m ? "text-foreground" : "text-muted-foreground hover:text-foreground/80",
            )}
          >
            {m === "upload" ? <Upload className="h-3.5 w-3.5" /> : <CloudUpload className="h-3.5 w-3.5" />}
            {m === "upload" ? "Upload files" : "Paste URL"}
            {activeMode === m && (
              <motion.span
                layoutId="picker-upload-tab"
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-foreground rounded-full"
                transition={{ type: "spring", stiffness: 500, damping: 35 }}
              />
            )}
          </button>
        ))}
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto p-5 space-y-4">
        {activeMode === "upload" ? (
          <>
            <UploadDropzone
              onFilesAdded={handleFilesAdded}
              disabled={isUploading || uploadFiles.length >= MAX_FILE_COUNT}
              maxFiles={MAX_FILE_COUNT}
              acceptedMediaType={acceptedMediaType}
            />
            {uploadFiles.length > 0 && (
              <div className="space-y-1.5">
                {uploadFiles.map((f) => (
                  <FileListItem
                    key={f.id}
                    id={f.id}
                    file={f.file}
                    url={f.url}
                    preview={f.preview}
                    status={f.status}
                    error={f.error}
                    mediaType={f.mediaType}
                    onRemove={handleRemoveFile}
                    disabled={isUploading}
                  />
                ))}
              </div>
            )}
            {uploadFiles.length > 0 && pendingCount > 0 && (
              <div className="flex justify-end sticky bottom-0 pt-2 bg-gradient-to-t from-background via-background to-transparent">
                <Button onClick={handleUpload} disabled={!canUpload} className="gap-2 cursor-pointer">
                  {isUploading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Uploading {doneCount}/{files.length}
                    </>
                  ) : (
                    <>
                      <CloudUpload className="h-4 w-4" />
                      Upload {pendingCount} file{pendingCount === 1 ? "" : "s"}
                    </>
                  )}
                </Button>
              </div>
            )}
          </>
        ) : (
          <>
            <UrlPasteInput onUrlAdded={handleUrlAdded} disabled={isUploading} acceptedMediaType={acceptedMediaType} />
            {urlFiles.length > 0 && (
              <>
                <Separator />
                <p className="text-sm font-medium">Added URLs</p>
                <div className="space-y-1.5">
                  {urlFiles.map((f) => (
                    <FileListItem
                      key={f.id}
                      id={f.id}
                      url={f.url}
                      preview={f.preview}
                      status={f.status}
                      error={f.error}
                      mediaType={f.mediaType}
                      onRemove={handleRemoveFile}
                      disabled={isUploading}
                    />
                  ))}
                </div>
                <div className="flex justify-end">
                  <Button onClick={handleUrlDone} disabled={!hasUrlItems || isUploading} className="cursor-pointer">
                    {isUploading ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        Adding...
                      </>
                    ) : (
                      "Add to workbench"
                    )}
                  </Button>
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
