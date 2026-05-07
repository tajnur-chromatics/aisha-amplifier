"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { useCreateProductWorkbenchGenerationJob } from "@/features/product-workbench/hooks/use-product-workbench-generation-job";
import { GenerationJobType, MediaType } from "@/features/product-workbench/types";
import { buildProductSwapPrompt } from "@/features/product-workbench/utils/build-product-swap-prompt";
import {
  formatSeconds,
  getVideoDuration,
  MAX_VIDEO_DISPLAY_SECONDS,
  MAX_VIDEO_TOTAL_DURATION_SECONDS,
} from "@/features/product-workbench/utils/video-constraints";
import type { PickerTarget, SlotAsset } from "../../shared/types/workbench-slot.types";

interface UseProductSwapProps {
  workbenchId: number;
  brandId: number;
}

export function useProductSwap({ workbenchId, brandId }: UseProductSwapProps) {
  const router = useRouter();
  const { mutateAsync: createJob, isPending: isCreating } = useCreateProductWorkbenchGenerationJob();

  const [videoSlot, setVideoSlot] = useState<SlotAsset | null>(null);
  const [videoDurationSec, setVideoDurationSec] = useState<number | null>(null);
  const [videoError, setVideoError] = useState<string | null>(null);
  const [imageSlots, setImageSlots] = useState<(SlotAsset | null)[]>(Array(5).fill(null));
  const [direction, setDirection] = useState("");
  const [duration, setDuration] = useState(8);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [pickerTarget, setPickerTarget] = useState<PickerTarget | null>(null);

  const filledImages = imageSlots.filter(Boolean) as SlotAsset[];
  const isSubmitting = isCreating;

  const videoOverLimit = videoDurationSec != null && videoDurationSec > MAX_VIDEO_TOTAL_DURATION_SECONDS;
  const canGenerate = !!videoSlot && filledImages.length > 0 && !videoOverLimit;

  const disabledReason = !videoSlot
    ? "Pick a source video first."
    : filledImages.length === 0
      ? "Pick at least one product image."
      : videoOverLimit
        ? `Source video is ${formatSeconds(videoDurationSec ?? 0)} - the limit is ${formatSeconds(MAX_VIDEO_DISPLAY_SECONDS)}.`
        : null;

  const selectedUrls = new Set<string>([
    ...(videoSlot ? [videoSlot.url] : []),
    ...imageSlots.filter(Boolean).map((s) => s!.url),
  ]);

  async function acceptVideo(url: string) {
    let dur: number | null = null;
    try {
      dur = await getVideoDuration(url);
    } catch {
      setVideoError("Couldn't read this video's duration. Try a different file.");
      return;
    }
    if (dur > MAX_VIDEO_TOTAL_DURATION_SECONDS) {
      setVideoError(
        `This video is ${formatSeconds(dur)}. Trim it to ${formatSeconds(MAX_VIDEO_DISPLAY_SECONDS)} or shorter.`,
      );
      return;
    }
    setVideoError(null);
    setVideoSlot({ url, mediaType: MediaType.Video });
    setVideoDurationSec(dur);
  }

  function clearVideo() {
    setVideoSlot(null);
    setVideoDurationSec(null);
    setVideoError(null);
  }

  function openPicker(target: PickerTarget) {
    setPickerTarget(target);
  }

  function closePicker() {
    setPickerTarget(null);
  }

  function handleAssetSelect(asset: SlotAsset) {
    if (!pickerTarget) {
      closePicker();
      return;
    }
    if (pickerTarget.kind === "video") {
      if (asset.mediaType !== MediaType.Video) {
        toast.error("Source video slot only accepts video files.");
        return;
      }
      void acceptVideo(asset.url);
      closePicker();
      return;
    }
    if (pickerTarget.kind === "image") {
      if (asset.mediaType !== MediaType.Image) {
        toast.error("Product slots only accept image files.");
        return;
      }
      if (selectedUrls.has(asset.url) && imageSlots[pickerTarget.slotIndex]?.url !== asset.url) {
        toast.error("This image is already in a slot.");
        return;
      }
      setImageSlots((prev) => {
        const n = [...prev];
        n[pickerTarget.slotIndex] = asset;
        return n;
      });
      closePicker();
      return;
    }
  }

  async function handleGenerate() {
    if (!canGenerate || !videoSlot) return;
    try {
      const prompt = buildProductSwapPrompt(filledImages.length);
      const references = [
        { type: MediaType.Video, url: videoSlot.url },
        ...filledImages.map((img) => ({ type: MediaType.Image, url: img.url })),
      ];
      await createJob({
        productWorkbenchId: workbenchId,
        type: GenerationJobType.Video,
        textPrompt: direction.trim()
          ? `${prompt}\n\nAdditional direction (overrides above if conflicting): ${direction.trim()}`
          : prompt,
        references,
        durationSeconds: duration,
      });
      toast.success("Product Swap generation started");
      router.push(`/brands/${brandId}/product-workbench/${workbenchId}/manage?tab=jobs`);
    } catch {
      toast.error("Generation failed. Please try again.");
    }
  }

  return {
    videoSlot,
    videoDurationSec,
    videoError,
    imageSlots,
    direction,
    duration,
    filledImages,
    canGenerate,
    disabledReason,
    isSubmitting,
    handleGenerate,
    pickerTarget,
    openPicker,
    closePicker,
    handleAssetSelect,
    uploadOpen,
    setUploadOpen,
    setVideoSlot,
    clearVideo,
    setImageSlots,
    setDirection,
    setDuration,
    selectedUrls,
  };
}
