"use client";

import { Eye, ImageIcon, Sparkles, Trash2, Upload } from "lucide-react";
import { useState } from "react";
import { HoverVideo } from "@/components/hover-video";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import {
  useDeleteProductWorkbenchAsset,
  useProductWorkbenchAssets,
} from "@/features/product-workbench/hooks/use-product-workbench-asset";
import type { ProductWorkbenchAsset } from "@/features/product-workbench/types";
import { AssetSourceType, MediaType } from "@/features/product-workbench/types";
import { cn } from "@/lib/utils";
import { MediaPreviewDialog } from "./media-preview-dialog";
import { UploadAssetDialog } from "./upload-asset-dialog";

export function WorkbenchAssetsTab({ workbenchId }: { workbenchId: number }) {
  const [_uploadOpen, setUploadOpen] = useState(false);
  const [deleteAssetId, setDeleteAssetId] = useState<number | null>(null);
  const [previewAsset, setPreviewAsset] = useState<ProductWorkbenchAsset | null>(null);

  const { data: assets, isLoading } = useProductWorkbenchAssets({
    ProductWorkbenchId: workbenchId,
    PageNumber: 1,
    PageSize: 50,
  });

  const deleteAsset = useDeleteProductWorkbenchAsset();

  const handleDeleteAsset = async () => {
    if (deleteAssetId === null) return;
    await deleteAsset.mutateAsync(deleteAssetId, {
      onSuccess: () => {
        setDeleteAssetId(null);
      },
    });
  };

  if (isLoading) {
    return (
      <div
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5 gap-2 sm:gap-3"
        data-testid="assets-loading"
      >
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <Skeleton key={i} className="h-48 rounded-xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4" data-testid="workbench-assets-tab">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-sm text-muted-foreground">
          {assets && assets.length > 0 ? `${assets.length} asset${assets.length !== 1 ? "s" : ""}` : "No assets"}
        </div>
        <Button onClick={() => setUploadOpen(true)} size="sm">
          <Upload className="h-4 w-4" />
          Upload Asset
        </Button>
      </div>

      {/* Assets Grid */}
      {assets && assets.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5 gap-2 sm:gap-3">
          {assets.map((asset) => (
            <AssetCard
              key={asset.productWorkbenchAssetId}
              asset={asset}
              onDelete={() => setDeleteAssetId(asset.productWorkbenchAssetId)}
              onPreview={() => setPreviewAsset(asset)}
              isDeleting={deleteAsset.isPending}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
          <div className="rounded-full bg-muted p-6 mb-4">
            <ImageIcon className="h-12 w-12 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold mb-2">No assets yet</h3>
          <p className="text-sm text-muted-foreground max-w-md mb-6">
            Upload images, videos, or documents to use in AI generation
          </p>
          <Button onClick={() => setUploadOpen(true)}>
            <Upload className="h-4 w-4" />
            Upload Asset
          </Button>
        </div>
      )}
      {/* Upload Dialog */}
      <UploadAssetDialog open={_uploadOpen} onOpenChange={setUploadOpen} workbenchId={workbenchId} />

      {/* Delete Confirmation */}
      <AlertDialog
        open={deleteAssetId !== null}
        onOpenChange={(open) => {
          if (!open && !deleteAsset.isPending) {
            setDeleteAssetId(null);
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Asset</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this asset? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteAsset.isPending}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteAsset}
              disabled={deleteAsset.isPending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteAsset.isPending ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <MediaPreviewDialog
        open={!!previewAsset}
        onOpenChange={(open) => {
          if (!open) setPreviewAsset(null);
        }}
        url={previewAsset?.storageUrl}
        type={previewAsset?.type === MediaType.Video ? "video" : "image"}
      />
    </div>
  );
}

// Asset Card Component
interface AssetCardProps {
  asset: ProductWorkbenchAsset;
  onDelete: () => void;
  onPreview: () => void;
  isDeleting: boolean;
}

function AssetCard({ asset, onDelete, onPreview, isDeleting }: AssetCardProps) {
  const [isMediaLoaded, setIsMediaLoaded] = useState(false);
  const [isMediaError, setIsMediaError] = useState(false);

  const isImage = asset.type === MediaType.Image;
  const isUploaded = asset.assetSource === AssetSourceType.Upload;

  return (
    <div
      data-testid={`asset-card-${asset.productWorkbenchAssetId}`}
      className="rounded-xl border bg-card overflow-hidden hover:shadow-md transition-shadow group"
    >
      {/* Preview Area */}
      <div
        className="relative bg-muted/50 overflow-hidden h-[220px] flex items-center justify-center cursor-pointer"
        onClick={onPreview}
      >
        {/* Blurred Background */}
        {asset.storageUrl &&
          !isMediaError &&
          (isImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={asset.storageUrl}
              alt=""
              className="absolute inset-0 w-full h-full object-cover blur-2xl scale-110 opacity-60"
            />
          ) : (
            <video
              src={asset.storageUrl}
              muted
              playsInline
              preload="metadata"
              aria-hidden
              className="absolute inset-0 w-full h-full object-cover blur-2xl scale-110 opacity-60 pointer-events-none"
            />
          ))}

        {/* Foreground Content */}
        {asset.storageUrl ? (
          isImage ? (
            <div className="relative w-full h-full flex items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={isMediaError ? "/placeholder" : asset.storageUrl}
                alt={`Asset ${asset.productWorkbenchAssetId}`}
                className={cn(
                  "max-w-full max-h-[220px] object-contain transition-opacity",
                  isMediaLoaded ? "opacity-100" : "opacity-0",
                )}
                onLoad={() => setIsMediaLoaded(true)}
                onError={() => setIsMediaError(true)}
                data-testid={`asset-image-${asset.productWorkbenchAssetId}`}
              />
            </div>
          ) : (
            <div className="relative w-full h-full flex items-center justify-center">
              <HoverVideo
                src={`${asset.storageUrl}#t=0.1`}
                preload="auto"
                videoClassName={cn(
                  "max-w-full max-h-[220px] object-contain transition-opacity",
                  isMediaLoaded ? "opacity-100" : "opacity-0",
                )}
                onLoadedData={() => setIsMediaLoaded(true)}
                onError={() => setIsMediaError(true)}
              />
            </div>
          )
        ) : (
          <div className="flex items-center justify-center h-full">
            <ImageIcon className="h-12 w-12 text-muted-foreground" />
          </div>
        )}

        {/* Top-right action buttons */}
        <div
          className="absolute top-2 right-2 z-20 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity"
          onClick={(e) => e.stopPropagation()}
        >
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 bg-background/80 hover:bg-background backdrop-blur-sm"
            onClick={onPreview}
            data-testid={`preview-asset-${asset.productWorkbenchAssetId}`}
          >
            <Eye className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950"
            onClick={onDelete}
            disabled={isDeleting}
            data-testid={`delete-asset-${asset.productWorkbenchAssetId}`}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>

        {/* Source corner tag - top-left, tooltip on hover */}
        <div className="absolute top-0 left-0 z-20">
          <TooltipProvider delayDuration={300}>
            <Tooltip>
              <TooltipTrigger asChild>
                <div
                  className={cn(
                    "flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-br-xl backdrop-blur-sm cursor-default select-none",
                    isUploaded ? "bg-primary/85 text-white" : "bg-success/85 text-white",
                  )}
                  data-testid={`asset-source-${asset.productWorkbenchAssetId}`}
                >
                  {isUploaded ? <Upload className="h-3 w-3" /> : <Sparkles className="h-3 w-3" />}
                  {isUploaded ? "Uploaded" : "Generated"}
                </div>
              </TooltipTrigger>
              <TooltipContent side="right" className="text-xs">
                {isUploaded ? "Asset uploaded by you" : "AI-generated by your workbench"}
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      </div>
    </div>
  );
}
