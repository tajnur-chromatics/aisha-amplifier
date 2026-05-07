"use client";

import { Check, ImageOff, Music, Play, Plus, Search, ShoppingBag, UserCircle2, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useBrandContext } from "@/context/brand-context";
import { useClipSearch } from "@/features/content-assistant/hooks/use-clip-search";
import {
  brandAssetToAssetItem,
  brandAssetToClipItem,
  clipDtoToClipItem,
} from "@/features/content-assistant/utils/clip-mappers";
import { UploadDialog } from "@/features/product-studio/components/upload-dialog";
import { useBrandAssets } from "@/features/product-studio/hooks/use-brand-assets";
import type { BrandAsset } from "@/features/product-studio/types";
import { AssetType } from "@/features/product-studio/types";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { cn } from "@/lib/utils";
import type { AssetItem, ChatMention, ChatMentionKind, ChatMentionSource, ClipItem } from "@/types/reel-wizard";

export type BrowsablePickerType = "product" | "avatar" | "audio" | "clip";

interface AssetBrowserDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pickerType: BrowsablePickerType;
  onConfirm: (mention: ChatMention) => void;
  /** Bubble uploads to the in-chat picker so its grid stays in sync. */
  onUploaded?: (asset: BrandAsset) => void;
  /**
   * Fires when the user confirms a clip from Browse-all so the in-chat picker
   * can append it as a tile (the user might have picked a clip that was not
   * in the agent's static suggestions).
   */
  onClipResolved?: (clip: ClipItem) => void;
}

type ClipSourceTab = "inspiration" | "mine";

const PAGE_SIZE = 24;

const TITLES: Record<BrowsablePickerType, string> = {
  product: "Browse all products",
  avatar: "Browse all avatars",
  audio: "Browse all music",
  clip: "Browse all clips",
};

const ICONS: Record<BrowsablePickerType, React.ComponentType<{ className?: string }>> = {
  product: ShoppingBag,
  avatar: UserCircle2,
  audio: Music,
  clip: Play,
};

export function pickerAssetType(t: BrowsablePickerType): AssetType {
  switch (t) {
    case "product":
      return AssetType.Product;
    case "avatar":
      return AssetType.Avatar;
    case "audio":
      return AssetType.Audio;
    case "clip":
      return AssetType.Clip;
  }
}

export function AssetBrowserDialog({
  open,
  onOpenChange,
  pickerType,
  onConfirm,
  onUploaded,
  onClipResolved,
}: AssetBrowserDialogProps) {
  const { selectedBrand } = useBrandContext();
  const brandId = selectedBrand?.brandId ?? 0;

  const [search, setSearch] = useState("");
  const [pageNumber, setPageNumber] = useState(1);
  const [selectedItem, setSelectedItem] = useState<{ id: number; label: string; thumbnailUrl?: string } | null>(null);
  // Holds the full ClipItem when a clip tile is selected so we can hand it to
  // the in-chat picker (which needs more than just id/label/thumb).
  const [resolvedClip, setResolvedClip] = useState<ClipItem | null>(null);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [totalPages, setTotalPages] = useState(0);
  const [clipTab, setClipTab] = useState<ClipSourceTab>("inspiration");
  const bodyRef = useRef<HTMLDivElement>(null);
  const hasNextPage = totalPages > 0 && pageNumber < totalPages;

  // Reset state when dialog reopens or type changes
  useEffect(() => {
    if (!open) return;
    setSearch("");
    setPageNumber(1);
    setSelectedItem(null);
    setResolvedClip(null);
    setClipTab("inspiration");
  }, [open, pickerType]);

  // Reset to page 1 when search changes
  useEffect(() => {
    setPageNumber(1);
  }, [search]);

  // Reset pagination meta + page when picker type or clip tab changes (different query series)
  useEffect(() => {
    setTotalPages(0);
    setPageNumber(1);
  }, [pickerType, clipTab]);

  // Snap scroll to top whenever the page changes
  useEffect(() => {
    bodyRef.current?.scrollTo({ top: 0, behavior: "auto" });
  }, [pageNumber]);

  const Icon = ICONS[pickerType];
  const title = TITLES[pickerType];

  function handleConfirm() {
    if (!selectedItem) return;
    if (pickerType === "clip" && resolvedClip) onClipResolved?.(resolvedClip);
    // Clips: Inspiration tab → stock library; Mine tab → user-uploaded BrandAsset.
    // Everything else (product / avatar / audio) is always a BrandAsset.
    const clipSource: ChatMentionSource =
      pickerType === "clip" && clipTab === "inspiration" ? "clip_library" : "brand_asset";
    onConfirm({
      id: selectedItem.id,
      kind: pickerType as ChatMentionKind,
      label: selectedItem.label,
      clip_source: clipSource,
      thumbnailUrl: selectedItem.thumbnailUrl,
    });
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="w-[90vw] max-w-none h-[90vh] p-0 gap-0 overflow-hidden flex flex-col sm:max-w-none"
        data-testid="asset-browser-dialog"
      >
        <DialogHeader className="px-5 py-4 pr-14 border-b border-border flex-row items-center gap-3 space-y-0">
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <Icon className="h-5 w-5 text-primary shrink-0" />
            <DialogTitle className="truncate">{title}</DialogTitle>
          </div>
          {pickerType === "clip" && <ClipTabs active={clipTab} onChange={setClipTab} brandId={brandId} />}
          {brandId > 0 && (pickerType !== "clip" || clipTab === "mine") && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setUploadOpen(true)}
              data-testid="asset-browser-upload"
              className="h-9 shrink-0"
            >
              <Plus className="h-4 w-4 mr-1" />
              Upload
            </Button>
          )}
          <div className="relative w-72 max-w-full shrink">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Search ${pickerType}s...`}
              className="pl-8 h-9"
              data-testid="asset-browser-search"
            />
          </div>
        </DialogHeader>

        <div ref={bodyRef} className="flex-1 min-h-0 overflow-y-auto px-5 py-4">
          {pickerType === "clip" ? (
            clipTab === "inspiration" ? (
              <ClipBrowserBody
                search={search}
                pageNumber={pageNumber}
                onSelect={(clip) => {
                  setResolvedClip(clip);
                  setSelectedItem({
                    id: clip.id,
                    label: clip.title,
                    thumbnailUrl: clip.thumbnail_url || undefined,
                  });
                }}
                selectedId={selectedItem?.id ?? null}
                onTotalPagesChange={setTotalPages}
              />
            ) : (
              <MyClipsBrowserBody
                brandId={brandId}
                search={search}
                pageNumber={pageNumber}
                onSelect={(clip) => {
                  setResolvedClip(clip);
                  setSelectedItem({
                    id: clip.id,
                    label: clip.title,
                    thumbnailUrl: clip.thumbnail_url || undefined,
                  });
                }}
                selectedId={selectedItem?.id ?? null}
                onAddNew={() => setUploadOpen(true)}
                onTotalPagesChange={setTotalPages}
              />
            )
          ) : (
            <BrandAssetBrowserBody
              brandId={brandId}
              pickerType={pickerType}
              search={search}
              pageNumber={pageNumber}
              onSelect={(asset) =>
                setSelectedItem({
                  id: asset.id,
                  label: asset.label,
                  thumbnailUrl: asset.thumbnail_url || undefined,
                })
              }
              selectedId={selectedItem?.id ?? null}
              onAddNew={() => setUploadOpen(true)}
              onTotalPagesChange={setTotalPages}
            />
          )}
        </div>

        <div className="px-5 py-3 border-t border-border flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={pageNumber <= 1}
              onClick={() => setPageNumber((p) => Math.max(1, p - 1))}
              data-testid="asset-browser-prev"
            >
              Previous
            </Button>
            <span className="text-xs text-muted-foreground">
              Page {pageNumber}
              {totalPages > 0 ? ` of ${totalPages}` : ""}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={!hasNextPage}
              onClick={() => hasNextPage && setPageNumber((p) => p + 1)}
              data-testid="asset-browser-next"
            >
              Next
            </Button>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground truncate max-w-[280px]">
              {selectedItem ? (
                <>
                  <Check className="inline h-3 w-3 text-primary mr-1" />
                  <span className="text-foreground/80 font-medium">{selectedItem.label}</span>
                </>
              ) : (
                "Pick one to use in your reel"
              )}
            </span>
            <Button variant="ghost" size="sm" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button size="sm" onClick={handleConfirm} disabled={!selectedItem} data-testid="asset-browser-confirm">
              Use selected
            </Button>
          </div>
        </div>
      </DialogContent>

      {brandId > 0 && (
        <UploadDialog
          open={uploadOpen}
          onOpenChange={setUploadOpen}
          brandId={brandId}
          initialAssetType={pickerAssetType(pickerType)}
          onUploaded={(asset) => {
            // useBrandAssets refetches via mutation invalidation; pre-select
            // the new tile so the user can hit "Use selected" in one click.
            // For clips, also flip to the Mine tab where uploads live.
            if (pickerType === "clip") setClipTab("mine");
            setSelectedItem({
              id: asset.brandAssetId,
              label: asset.title,
              thumbnailUrl: asset.originalUrl,
            });
            onUploaded?.(asset);
          }}
        />
      )}
    </Dialog>
  );
}

function BrandAssetBrowserBody({
  brandId,
  pickerType,
  search,
  pageNumber,
  onSelect,
  selectedId,
  onAddNew,
  onTotalPagesChange,
}: {
  brandId: number;
  pickerType: "product" | "avatar" | "audio";
  search: string;
  pageNumber: number;
  onSelect: (item: AssetItem) => void;
  selectedId: number | null;
  onAddNew: () => void;
  onTotalPagesChange: (totalPages: number) => void;
}) {
  const debouncedSearch = useDebouncedValue(search, 300);

  const assetTypeMap: Record<typeof pickerType, AssetType> = {
    product: AssetType.Product,
    avatar: AssetType.Avatar,
    audio: AssetType.Audio,
  };

  const { assets, pagination, isLoading, isError } = useBrandAssets(
    {
      brandId,
      assetType: assetTypeMap[pickerType],
      searchTerm: debouncedSearch || undefined,
      pageNumber,
      pageSize: PAGE_SIZE,
    },
    brandId > 0,
  );

  useEffect(() => {
    if (pagination) onTotalPagesChange(pagination.totalPages);
  }, [pagination, onTotalPagesChange]);

  const items = useMemo(() => assets.map(brandAssetToAssetItem), [assets]);

  if (brandId <= 0) {
    return <BodyMessage tone="muted" text="Select a brand to browse its library." />;
  }

  if (isError) {
    return <BodyMessage tone="error" text={`Failed to load ${pickerType}s. Try again.`} />;
  }

  if (isLoading) {
    return <SkeletonGrid />;
  }

  if (items.length === 0) {
    const labels: Record<typeof pickerType, { noun: string; plural: string }> = {
      product: { noun: "product", plural: "products" },
      avatar: { noun: "avatar", plural: "avatars" },
      audio: { noun: "track", plural: "tracks" },
    };
    const { noun, plural } = labels[pickerType];
    return (
      <div className="h-full flex flex-col items-center justify-center text-center gap-3">
        <p className="text-sm text-muted-foreground">
          No {plural} {debouncedSearch ? "match your search" : "yet"}.
        </p>
        {!debouncedSearch && (
          <Button onClick={onAddNew} data-testid="asset-browser-add-new">
            <Plus className="h-4 w-4 mr-1" />
            Add your first {noun}
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3" data-testid="asset-browser-grid">
      {items.map((item) => (
        <BrowserTile
          key={item.id}
          imageUrl={item.thumbnail_url}
          title={item.label}
          subtitle={item.media_type}
          selected={selectedId === item.id}
          onClick={() => onSelect(item)}
        />
      ))}
      {items.length < PAGE_SIZE && <UploadTile onClick={onAddNew} />}
    </div>
  );
}

function ClipTabs({
  active,
  onChange,
  brandId,
}: {
  active: ClipSourceTab;
  onChange: (next: ClipSourceTab) => void;
  brandId: number;
}) {
  const tabs: { id: ClipSourceTab; label: string; disabled?: boolean }[] = [
    { id: "inspiration", label: "Inspiration" },
    { id: "mine", label: "Mine", disabled: brandId <= 0 },
  ];
  return (
    <div
      className="inline-flex items-center rounded-md border border-border bg-muted/40 p-0.5 shrink-0"
      data-testid="asset-browser-clip-tabs"
      role="tablist"
    >
      {tabs.map((t) => (
        <button
          key={t.id}
          type="button"
          role="tab"
          aria-selected={active === t.id}
          disabled={t.disabled}
          onClick={() => onChange(t.id)}
          data-testid={`asset-browser-clip-tab-${t.id}`}
          className={cn(
            "h-8 px-3 text-xs font-medium rounded-[5px] transition-colors cursor-pointer",
            active === t.id ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
            t.disabled && "opacity-50 cursor-not-allowed",
          )}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

function MyClipsBrowserBody({
  brandId,
  search,
  pageNumber,
  onSelect,
  selectedId,
  onAddNew,
  onTotalPagesChange,
}: {
  brandId: number;
  search: string;
  pageNumber: number;
  onSelect: (clip: ClipItem) => void;
  selectedId: number | null;
  onAddNew: () => void;
  onTotalPagesChange: (totalPages: number) => void;
}) {
  const debouncedSearch = useDebouncedValue(search, 300);
  const { assets, pagination, isLoading, isError } = useBrandAssets(
    {
      brandId,
      assetType: AssetType.Clip,
      searchTerm: debouncedSearch || undefined,
      pageNumber,
      pageSize: PAGE_SIZE,
    },
    brandId > 0,
  );

  useEffect(() => {
    if (pagination) onTotalPagesChange(pagination.totalPages);
  }, [pagination, onTotalPagesChange]);

  const clips = useMemo(() => assets.map(brandAssetToClipItem), [assets]);

  if (brandId <= 0) {
    return <BodyMessage tone="muted" text="Select a brand to browse your uploaded clips." />;
  }
  if (isError) {
    return <BodyMessage tone="error" text="Failed to load your clips. Try again." />;
  }
  if (isLoading) {
    return <SkeletonGrid />;
  }
  if (clips.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-center gap-3">
        <p className="text-sm text-muted-foreground">
          No clips uploaded {debouncedSearch ? "match your search" : "yet"}.
        </p>
        {!debouncedSearch && (
          <Button onClick={onAddNew} data-testid="asset-browser-add-new">
            <Plus className="h-4 w-4 mr-1" />
            Upload your first clip
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3" data-testid="asset-browser-grid">
      {clips.map((clip) => (
        <BrowserTile
          key={clip.id}
          imageUrl={clip.thumbnail_url}
          videoUrl={clip.video_url}
          title={clip.title}
          subtitle={clip.duration_secs ? `${clip.duration_secs.toFixed(1)}s` : undefined}
          selected={selectedId === clip.id}
          onClick={() => onSelect(clip)}
        />
      ))}
      {clips.length < PAGE_SIZE && <UploadTile onClick={onAddNew} />}
    </div>
  );
}

function ClipBrowserBody({
  search,
  pageNumber,
  onSelect,
  selectedId,
  onTotalPagesChange,
}: {
  search: string;
  pageNumber: number;
  onSelect: (clip: ClipItem) => void;
  selectedId: number | null;
  onTotalPagesChange: (totalPages: number) => void;
}) {
  const {
    clips: clipDtos,
    pagination,
    isLoading,
    isError,
  } = useClipSearch({
    search,
    pageNumber,
    pageSize: PAGE_SIZE,
  });

  useEffect(() => {
    if (pagination) onTotalPagesChange(pagination.totalPages);
  }, [pagination, onTotalPagesChange]);

  const clips = useMemo(() => clipDtos.map(clipDtoToClipItem), [clipDtos]);

  if (isError) {
    return <BodyMessage tone="error" text="Failed to load clips. Try again." />;
  }

  if (isLoading) {
    return <SkeletonGrid />;
  }

  if (clips.length === 0) {
    return <BodyMessage tone="muted" text={search ? "No clips match your search." : "No clips available right now."} />;
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3" data-testid="asset-browser-grid">
      {clips.map((clip) => (
        <BrowserTile
          key={clip.id}
          imageUrl={clip.thumbnail_url}
          videoUrl={clip.video_url}
          title={clip.title}
          subtitle={clip.duration_secs ? `${clip.duration_secs.toFixed(1)}s` : undefined}
          selected={selectedId === clip.id}
          onClick={() => onSelect(clip)}
        />
      ))}
    </div>
  );
}

function BrowserTile({
  imageUrl,
  videoUrl,
  title,
  subtitle,
  selected,
  onClick,
}: {
  imageUrl?: string;
  /** When set and no imageUrl loads, render the video's first frame as poster. */
  videoUrl?: string;
  title: string;
  subtitle?: string;
  selected: boolean;
  onClick: () => void;
}) {
  const [imgErrored, setImgErrored] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const hasImg = !!imageUrl && !imgErrored;
  const hasVideo = !!videoUrl && !hasImg;
  return (
    <button
      type="button"
      onClick={onClick}
      data-testid={`asset-browser-tile-${title}`}
      className={cn(
        "group relative aspect-square overflow-hidden rounded-lg border-2 transition-all bg-black/5 dark:bg-white/5 cursor-pointer text-left",
        selected ? "border-primary ring-4 ring-primary/30" : "border-transparent hover:border-border/80",
      )}
    >
      {hasImg ? (
        <>
          {!loaded && (
            <div className="absolute inset-0 z-[2] overflow-hidden bg-muted dark:bg-white/[0.12] animate-pulse">
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-foreground/20 dark:via-white/25 to-transparent animate-skeleton-shimmer" />
            </div>
          )}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageUrl}
            alt=""
            role="presentation"
            aria-hidden="true"
            className={cn(
              "absolute inset-0 w-full h-full object-cover blur-2xl scale-110 opacity-0 transition-opacity duration-500",
              loaded && "opacity-60",
            )}
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageUrl}
            alt={title}
            loading="lazy"
            className={cn(
              "relative z-[1] w-full h-full object-contain opacity-0 scale-[0.98] transition-[opacity,transform] duration-500 ease-out",
              loaded && "opacity-100 scale-100",
            )}
            onLoad={() => setLoaded(true)}
            onError={() => setImgErrored(true)}
          />
        </>
      ) : hasVideo ? (
        <>
          {!loaded && (
            <div className="absolute inset-0 z-[2] overflow-hidden bg-muted dark:bg-white/[0.12] animate-pulse">
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-foreground/20 dark:via-white/25 to-transparent animate-skeleton-shimmer" />
            </div>
          )}
          <video
            src={videoUrl}
            preload="metadata"
            muted
            playsInline
            onLoadedData={() => setLoaded(true)}
            className={cn(
              "relative z-[1] w-full h-full object-cover opacity-0 scale-[0.98] transition-[opacity,transform] duration-500 ease-out",
              loaded && "opacity-100 scale-100",
            )}
          />
        </>
      ) : (
        <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
          <ImageOff className="h-6 w-6" />
        </div>
      )}
      <div className="absolute inset-x-0 bottom-0 z-[3] bg-gradient-to-t from-black/85 via-black/40 to-transparent p-2">
        <p className="text-[12px] font-medium text-white truncate">{title}</p>
        {subtitle && <p className="text-[10px] text-white/70 truncate">{subtitle}</p>}
      </div>
      {selected && (
        <div className="absolute top-1.5 right-1.5 z-[4] flex h-6 w-6 items-center justify-center rounded-full bg-primary text-white shadow pointer-events-none">
          <Check className="h-3.5 w-3.5" strokeWidth={3} />
        </div>
      )}
    </button>
  );
}

function UploadTile({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      data-testid="asset-browser-upload-tile"
      className="group relative aspect-square rounded-lg border-2 border-dashed border-border hover:border-primary/60 hover:bg-primary/5 transition-colors flex flex-col items-center justify-center gap-1.5 cursor-pointer text-muted-foreground hover:text-primary"
    >
      <div className="h-10 w-10 rounded-full bg-muted/70 dark:bg-white/[0.06] group-hover:bg-primary/10 flex items-center justify-center transition-colors">
        <Plus className="h-5 w-5" />
      </div>
      <span className="text-[12px] font-medium">Upload</span>
    </button>
  );
}

function SkeletonGrid() {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3" data-testid="asset-browser-skeleton">
      {Array.from({ length: PAGE_SIZE }).map((_, i) => (
        <SkeletonTile key={i} delay={(i % 6) * 120} />
      ))}
    </div>
  );
}

function SkeletonTile({ delay }: { delay: number }) {
  return (
    <div
      className="relative aspect-square rounded-lg overflow-hidden bg-muted dark:bg-white/[0.12] border border-border/50 animate-pulse"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div
        className="absolute inset-0 bg-gradient-to-r from-transparent via-foreground/20 dark:via-white/25 to-transparent animate-skeleton-shimmer"
        style={{ animationDelay: `${delay}ms` }}
      />
    </div>
  );
}

function BodyMessage({ tone, text }: { tone: "error" | "muted"; text: string }) {
  return (
    <div className="h-full flex items-center justify-center">
      <div
        className={cn(
          "flex items-center gap-2 text-sm",
          tone === "error" ? "text-destructive" : "text-muted-foreground",
        )}
      >
        {tone === "error" && <X className="h-4 w-4" />}
        <span>{text}</span>
      </div>
    </div>
  );
}
