"use client";

import { useCallback } from "react";
import { MediaUploadDialog } from "@/components/common/media-uploader";
import { useCreateProductWorkbenchAsset } from "@/features/product-workbench/hooks/use-product-workbench-asset";
import { AssetSourceType, MediaType } from "@/features/product-workbench/types";
import { cloudinaryService } from "@/services/cloudinary-service";

interface UploadAssetDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  workbenchId: number;
}

export function UploadAssetDialog({ open, onOpenChange, workbenchId }: UploadAssetDialogProps) {
  const createAsset = useCreateProductWorkbenchAsset();

  const handleUploadComplete = useCallback(
    async (urls: Array<{ url: string; mediaType: "image" | "video" | "audio" }>) => {
      for (const { url, mediaType } of urls) {
        const type =
          mediaType === "video" ? MediaType.Video : mediaType === "audio" ? MediaType.Audio : MediaType.Image;
        await createAsset.mutateAsync({
          type,
          storageUrl: url,
          assetSource: AssetSourceType.Upload,
          productWorkbenchId: workbenchId,
        });
      }
    },
    [createAsset, workbenchId],
  );

  return (
    <MediaUploadDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Upload Asset"
      description="Upload images, videos, or audio, or paste a media URL"
      uploadToCloudinary={cloudinaryService.uploadToCloudinary}
      onUploadComplete={handleUploadComplete}
      maxFiles={10}
    />
  );
}
