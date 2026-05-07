"use client";

import { Check, ImageOff, LayoutGrid, Maximize2, Plus, ShoppingBag, UserCircle2 } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useBrandContext } from "@/context/brand-context";
import { brandAssetToAssetItem } from "@/features/content-assistant/utils/clip-mappers";
import { UploadDialog } from "@/features/product-studio/components/upload-dialog";
import { cn } from "@/lib/utils";
import type { AssetItem, AssetPickerData, ChatMention, ChatMentionKind } from "@/types/reel-wizard";
import { AssetBrowserDialog, pickerAssetType } from "./asset-browser-dialog";
import { PickerHeader } from "./picker-header";

interface AssetPickerGridProps {
  data: AssetPickerData;
  pickerType: "product" | "avatar";
  isStale?: boolean;
  preselectedId?: number | null;
  onSelect: (mention: ChatMention) => void;
  onSkip: () => void;
}

export function AssetPickerGrid({ data, pickerType, isStale, preselectedId, onSelect, onSkip }: AssetPickerGridProps) {
  const { selectedBrand } = useBrandContext();
  const brandId = selectedBrand?.brandId ?? 0;
  const [selectedId, setSelectedId] = useState<number | null>(preselectedId ?? null);
  const [previewItem, setPreviewItem] = useState<AssetItem | null>(null);
  const [browseOpen, setBrowseOpen] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  // Locally-uploaded assets appended after the agent's static suggestions so
  // a fresh upload appears on the tile immediately (no agent round-trip).
  const [extraAssets, setExtraAssets] = useState<AssetItem[]>([]);
  const items = useMemo(() => {
    const base = data?.assets ?? [];
    if (extraAssets.length === 0) return base;
    const seen = new Set(base.map((a) => a.id));
    return [...base, ...extraAssets.filter((a) => !seen.has(a.id))];
  }, [data?.assets, extraAssets]);
  // Reserve a slot for an inline "Upload" tile if there's room in the grid
  // (3 cols, capped at ~9 items so big lists aren't visually padded).
  // Always show when empty so the user has a path to add their first asset.
  const showUploadTile = !isStale && brandId > 0 && items.length < 9;
  if (items.length === 0 && !showUploadTile) return null;

  const kind: ChatMentionKind = pickerType;
  const isAvatar = pickerType === "avatar";
  const heading = isAvatar ? "Avatars" : "Products";
  const Icon = isAvatar ? UserCircle2 : ShoppingBag;
  const accent = isAvatar ? "text-violet-500" : "text-emerald-500";
  const itemNoun = isAvatar ? (items.length === 1 ? "avatar" : "avatars") : items.length === 1 ? "product" : "products";

  const selected = items.find((a) => a.id === selectedId);
  const useDisabled = isStale || !selected;

  function handleUse() {
    if (!selected) return;
    onSelect({
      id: selected.id,
      kind,
      clip_source: "brand_asset",
      label: selected.label || selected.title || selected.product_name || `Asset #${selected.id}`,
      thumbnailUrl: selected.thumbnail_url || undefined,
    });
  }

  return (
    <>
      <div
        data-testid={`picker-${pickerType}`}
        className={cn(
          "rounded-xl border border-border bg-card/40 p-3 flex flex-col gap-3 w-full max-w-[560px]",
          isStale && "opacity-60 pointer-events-none grayscale",
        )}
      >
        <PickerHeader
          icon={<Icon className={cn("h-3.5 w-3.5", accent)} />}
          title={heading}
          meta={`${items.length} ${itemNoun}`}
          isStale={isStale}
        />
        <div className="grid grid-cols-3 gap-2">
          {items.map((item) => (
            <AssetTile
              key={item.id}
              item={item}
              selected={selectedId === item.id}
              onSelect={() => setSelectedId(item.id)}
              onPreview={() => setPreviewItem(item)}
            />
          ))}
          {showUploadTile && <InlineUploadTile onClick={() => setUploadOpen(true)} />}
        </div>
        <PickerFooter
          selectedLabel={selected?.label || selected?.title || selected?.product_name || null}
          onSkip={onSkip}
          onUse={handleUse}
          onBrowseAll={isStale ? undefined : () => setBrowseOpen(true)}
          isStale={isStale}
          useDisabled={useDisabled}
          useTestId={`picker-${pickerType}-use`}
        />
      </div>
      <ImagePreviewDialog item={previewItem} onClose={() => setPreviewItem(null)} />
      {!isStale && (
        <AssetBrowserDialog
          open={browseOpen}
          onOpenChange={setBrowseOpen}
          pickerType={pickerType}
          onConfirm={onSelect}
        />
      )}
      {showUploadTile && (
        <UploadDialog
          open={uploadOpen}
          onOpenChange={setUploadOpen}
          brandId={brandId}
          initialAssetType={pickerAssetType(pickerType)}
          onUploaded={(asset) => {
            const item = brandAssetToAssetItem(asset);
            setExtraAssets((prev) => (prev.some((a) => a.id === item.id) ? prev : [...prev, item]));
            setSelectedId(item.id);
          }}
        />
      )}
    </>
  );
}

function InlineUploadTile({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      data-testid="picker-asset-upload"
      className="group relative aspect-square rounded-lg border-2 border-dashed border-border hover:border-primary/60 hover:bg-primary/5 transition-colors flex flex-col items-center justify-center gap-1 cursor-pointer text-muted-foreground hover:text-primary"
    >
      <div className="h-7 w-7 rounded-full bg-muted/70 dark:bg-white/[0.06] group-hover:bg-primary/10 flex items-center justify-center transition-colors">
        <Plus className="h-4 w-4" />
      </div>
      <span className="text-[10px] font-medium">Upload</span>
    </button>
  );
}

function AssetTile({
  item,
  selected,
  onSelect,
  onPreview,
}: {
  item: AssetItem;
  selected: boolean;
  onSelect: () => void;
  onPreview: () => void;
}) {
  const [errored, setErrored] = useState(false);
  const label = item.label || item.title || item.product_name || `#${item.id}`;
  const hasImg = item.thumbnail_url && !errored;
  return (
    <div
      className={cn(
        "group relative aspect-square overflow-hidden rounded-lg border-2 transition-all bg-black/5 dark:bg-white/5",
        selected ? "border-primary ring-4 ring-primary/30" : "border-transparent hover:border-border/80",
      )}
    >
      <button
        type="button"
        onClick={onSelect}
        data-testid={`picker-item-${item.id}`}
        title={label}
        className="absolute inset-0 cursor-pointer"
      >
        {hasImg ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={item.thumbnail_url}
              alt=""
              role="presentation"
              aria-hidden="true"
              className="absolute inset-0 w-full h-full object-cover blur-2xl scale-110 opacity-60"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={item.thumbnail_url}
              alt={label}
              loading="lazy"
              className="relative z-[1] w-full h-full object-contain"
              onError={() => setErrored(true)}
            />
          </>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
            <ImageOff className="h-6 w-6" />
          </div>
        )}
        <div className="absolute inset-x-0 bottom-0 z-[2] bg-gradient-to-t from-black/85 via-black/40 to-transparent p-1.5">
          <p className="text-[11px] font-medium text-white truncate text-left">{label}</p>
        </div>
      </button>
      {selected && (
        <div className="absolute top-1 right-1 z-[3] flex h-5 w-5 items-center justify-center rounded-full bg-primary text-white shadow pointer-events-none">
          <Check className="h-3 w-3" strokeWidth={3} />
        </div>
      )}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onPreview();
        }}
        aria-label="Enlarge"
        title="Enlarge"
        className="absolute top-1 left-1 z-[4] h-7 w-7 rounded-full bg-black/55 backdrop-blur-sm flex items-center justify-center text-white opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity cursor-pointer hover:bg-black/75"
      >
        <Maximize2 className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

function ImagePreviewDialog({ item, onClose }: { item: AssetItem | null; onClose: () => void }) {
  return (
    <Dialog open={item != null} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-3xl p-0 overflow-hidden bg-black border-0 gap-0 sm:max-w-3xl">
        <DialogTitle className="sr-only">{item?.label || item?.title || "Asset preview"}</DialogTitle>
        {item && (
          <div className="flex flex-col">
            <div className="relative w-full bg-black flex items-center justify-center overflow-hidden h-[70vh]">
              {item.thumbnail_url && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={item.thumbnail_url}
                  alt=""
                  role="presentation"
                  aria-hidden="true"
                  className="absolute inset-0 w-full h-full object-cover blur-3xl scale-125 opacity-50"
                />
              )}
              {item.original_url || item.thumbnail_url ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={item.original_url || item.thumbnail_url}
                  alt={item.label || item.title || ""}
                  className="relative z-[1] max-h-full max-w-full w-auto h-auto object-contain"
                />
              ) : (
                <div className="relative z-[1] flex items-center justify-center text-white/60">
                  <ImageOff className="h-12 w-12" />
                </div>
              )}
            </div>
            <div className="flex items-center gap-2 px-4 py-3 bg-background">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium truncate">{item.label || item.title}</p>
                {item.tags && (
                  <p className="text-[11px] text-muted-foreground truncate">
                    {item.tags.split(",").slice(0, 4).join(", ")}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

function PickerFooter({
  selectedLabel,
  onSkip,
  onUse,
  onBrowseAll,
  isStale,
  useDisabled,
  useTestId,
}: {
  selectedLabel: string | null;
  onSkip: () => void;
  onUse: () => void;
  onBrowseAll?: () => void;
  isStale?: boolean;
  useDisabled: boolean;
  useTestId: string;
}) {
  return (
    <div className="flex items-center justify-between gap-2 pt-1 border-t border-border/40">
      <span className="text-[11px] text-muted-foreground truncate min-w-0 flex-1">
        {selectedLabel ? (
          <>
            <Check className="inline h-3 w-3 text-primary mr-1" />
            <span className="text-foreground/80 font-medium">{selectedLabel}</span>
          </>
        ) : (
          <span className="opacity-60">Pick one to continue</span>
        )}
      </span>
      <div className="flex gap-1.5 shrink-0">
        {onBrowseAll && (
          <Button
            size="sm"
            variant="ghost"
            onClick={onBrowseAll}
            className="cursor-pointer h-7 px-2 text-primary hover:text-primary"
            data-testid={`${useTestId}-browse`}
          >
            <LayoutGrid className="h-3 w-3 mr-1" />
            Browse all
          </Button>
        )}
        <Button size="sm" variant="ghost" onClick={onSkip} disabled={isStale} className="cursor-pointer h-7 px-2">
          Skip
        </Button>
        <Button size="sm" onClick={onUse} disabled={useDisabled} data-testid={useTestId} className="cursor-pointer h-7">
          Use
        </Button>
      </div>
    </div>
  );
}
