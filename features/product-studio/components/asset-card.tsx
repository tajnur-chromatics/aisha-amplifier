"use client";

import { format } from "date-fns";
import { ImageIcon, MoreHorizontal, Music, Pencil, Trash2, Video } from "lucide-react";
import { motion } from "motion/react";
import Image from "next/image";
import { useState } from "react";
import { HoverVideo } from "@/components/hover-video";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Switch } from "@/components/ui/switch";
import { spring, stagger } from "@/lib/animations";
import { cn } from "@/lib/utils";
import { parseBackendTimestamp } from "@/utils/date";
import { AssetStatus, type BrandAsset, MediaType } from "../types";
import { AssetStatusBadge } from "./asset-status-badge";

function MediaTypePill({ mediaType }: { mediaType: MediaType }) {
  if (mediaType === MediaType.Audio) {
    return (
      <>
        <Music className="h-3 w-3" /> Audio
      </>
    );
  }
  if (mediaType === MediaType.Video) {
    return (
      <>
        <Video className="h-3 w-3" /> Video
      </>
    );
  }
  return (
    <>
      <ImageIcon className="h-3 w-3" /> Image
    </>
  );
}

interface AssetCardProps {
  asset: BrandAsset;
  index: number;
  onToggleRef: (assetId: number, value: boolean) => void;
  onView: (asset: BrandAsset) => void;
  onDelete: (asset: BrandAsset) => void;

  isSelected?: boolean;
  onToggleSelection?: (assetId: number) => void;
}

export function AssetCard({
  asset,
  index,
  onToggleRef,
  onView,
  onDelete,
  isSelected,
  onToggleSelection,
}: AssetCardProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ ...spring, ...stagger(0.04)(index) }}
      data-testid={`asset-card-${asset.brandAssetId}`}
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-xl transition-all duration-200",
        "bg-white/60 dark:bg-white/10 border",
        isSelected
          ? "border-primary shadow-md shadow-primary/20"
          : "border-white/65 dark:border-white/12 hover:shadow-md hover:border-white/80 dark:hover:border-white/20",
      )}
    >
      {/* Selection checkbox - sibling of thumbnail button to avoid nested-button HTML */}
      <div className="absolute left-2 top-2 z-30">
        <Checkbox
          data-testid={`asset-select-${asset.brandAssetId}`}
          checked={!!isSelected}
          onCheckedChange={() => onToggleSelection?.(asset.brandAssetId)}
          className="h-5 w-5 bg-white/80 backdrop-blur-sm shadow-sm cursor-pointer"
        />
      </div>

      {/* Thumbnail */}
      <button
        onClick={() => onView(asset)}
        className="relative aspect-square w-full overflow-hidden bg-black/5 dark:bg-white/5 cursor-pointer"
        data-testid={`asset-thumbnail-${asset.brandAssetId}`}
      >
        {asset.mediaType === MediaType.Audio ? (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-fuchsia-500/15 to-indigo-500/15">
            <Music className="h-10 w-10 text-fuchsia-500" />
          </div>
        ) : asset.mediaType === MediaType.Video && asset.originalUrl && !imgError ? (
          <HoverVideo
            src={asset.originalUrl}
            preload="auto"
            className="absolute inset-0"
            videoClassName="w-full h-full object-cover"
            onError={() => setImgError(true)}
          />
        ) : asset.originalUrl && !imgError ? (
          <Image
            src={asset.originalUrl}
            alt="Brand asset"
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <ImageIcon className="h-8 w-8 text-muted-foreground/30" />
          </div>
        )}

        {/* Subtle hover overlay */}
        <div className="absolute inset-0 bg-black/0 transition-colors duration-200 group-hover:bg-black/5 pointer-events-none" />

        {/* Status badge - only show non-Ready states */}
        {asset.status !== AssetStatus.Ready && (
          <div className="absolute right-2 top-2">
            <AssetStatusBadge status={asset.status} />
          </div>
        )}

        {/* Media type indicator */}
        <div className="absolute bottom-2 left-2 z-10 flex items-center gap-1 rounded-full bg-black/60 backdrop-blur-sm px-2 py-0.5 text-white text-[10px]">
          <MediaTypePill mediaType={asset.mediaType} />
        </div>
      </button>

      {/* Info */}
      <div className="flex flex-1 flex-col gap-1.5 p-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            {asset.title && <p className="truncate text-sm font-medium">{asset.title}</p>}
            {asset.assetCollectionName && (
              <p className="truncate text-[11px] text-muted-foreground">{asset.assetCollectionName}</p>
            )}
            {asset.createdAt && (
              <p className="text-[11px] text-muted-foreground/70">
                {format(parseBackendTimestamp(asset.createdAt), "MMM d, yyyy 'at' h:mm a")}
              </p>
            )}
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
                data-testid={`asset-menu-${asset.brandAssetId}`}
              >
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-40">
              <DropdownMenuItem onClick={() => onView(asset)}>
                <Pencil className="mr-2 h-3.5 w-3.5" />
                View / Edit
              </DropdownMenuItem>
              <DropdownMenuItem className="text-destructive focus:text-destructive" onClick={() => onDelete(asset)}>
                <Trash2 className="mr-2 h-3.5 w-3.5" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Tags preview */}
        {asset.status === AssetStatus.Ready && asset.tags && (
          <p className="line-clamp-1 text-xs text-muted-foreground">{asset.tags}</p>
        )}

        {/* Content ref toggle */}
        {asset.status === AssetStatus.Ready && (
          <div className="mt-auto flex items-center justify-between pt-2 border-t border-white/10">
            <span className="text-[11px] text-muted-foreground">Use as reference</span>
            <Switch
              data-testid={`asset-ref-toggle-${asset.brandAssetId}`}
              aria-label="Use as content reference"
              checked={asset.useAsContentRef}
              onCheckedChange={(checked) => onToggleRef(asset.brandAssetId, checked)}
              className="scale-75"
            />
          </div>
        )}
      </div>
    </motion.div>
  );
}
