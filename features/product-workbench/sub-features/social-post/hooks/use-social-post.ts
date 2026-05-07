"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useCreateProductWorkbenchGenerationJob } from "@/features/product-workbench/hooks/use-product-workbench-generation-job";
import { GenerationJobType, MediaType } from "@/features/product-workbench/types";
import { buildSocialPostPrompt } from "@/features/product-workbench/utils/build-social-post-prompt";
import type { PickerTarget, SlotAsset } from "../../shared/types/workbench-slot.types";
import {
  closestPlatform,
  SOCIAL_POST_MAX_EXTRAS,
  type SocialPostPlatform,
  type SocialPostStyle,
} from "../types/social-post.types";

interface UseSocialPostProps {
  workbenchId: number;
  brandId: number;
}

const PRODUCT_SLOT = 0;

export function useSocialPost({ workbenchId, brandId }: UseSocialPostProps) {
  const router = useRouter();
  const { mutateAsync: createJob, isPending: isCreating } = useCreateProductWorkbenchGenerationJob();

  const [productSlot, setProductSlot] = useState<SlotAsset | null>(null);
  const [extraSlots, setExtraSlots] = useState<(SlotAsset | null)[]>(Array(SOCIAL_POST_MAX_EXTRAS).fill(null));
  const [platform, setPlatform] = useState<SocialPostPlatform>("instagram-square");
  const [style, setStyle] = useState<SocialPostStyle>("auto");
  const [direction, setDirection] = useState("");
  const [uploadOpen, setUploadOpen] = useState(false);
  const [pickerTarget, setPickerTarget] = useState<PickerTarget | null>(null);
  const [sourceAspect, setSourceAspect] = useState<number | null>(null);
  const [autoMatched, setAutoMatched] = useState(false);
  const userTouchedPlatformRef = useRef(false);

  const filledExtras = extraSlots.filter(Boolean) as SlotAsset[];
  const canGenerate = !!productSlot;
  const isSubmitting = isCreating;

  const selectedUrls = new Set<string>([...(productSlot ? [productSlot.url] : []), ...filledExtras.map((s) => s.url)]);

  // Detect product image's natural aspect ratio whenever it changes
  useEffect(() => {
    if (!productSlot?.url) {
      setSourceAspect(null);
      return;
    }
    let cancelled = false;
    const img = new window.Image();
    img.onload = () => {
      if (cancelled) return;
      if (img.naturalWidth > 0 && img.naturalHeight > 0) {
        setSourceAspect(img.naturalWidth / img.naturalHeight);
      }
    };
    img.onerror = () => {
      if (!cancelled) setSourceAspect(null);
    };
    img.src = productSlot.url;
    return () => {
      cancelled = true;
    };
  }, [productSlot?.url]);

  // Auto-pick platform when source aspect changes (unless user manually changed it)
  useEffect(() => {
    if (sourceAspect == null || userTouchedPlatformRef.current) return;
    const next = closestPlatform(sourceAspect);
    setPlatform(next);
    setAutoMatched(true);
  }, [sourceAspect]);

  function handlePlatformChange(next: SocialPostPlatform) {
    userTouchedPlatformRef.current = true;
    setAutoMatched(false);
    setPlatform(next);
  }

  function clearExtra(idx: number) {
    setExtraSlots((prev) => {
      const n = [...prev];
      n[idx] = null;
      return n;
    });
  }

  function openPicker(target: PickerTarget) {
    setPickerTarget(target);
  }

  function closePicker() {
    setPickerTarget(null);
  }

  function handleAssetSelect(asset: SlotAsset) {
    if (!pickerTarget || pickerTarget.kind !== "image") {
      closePicker();
      return;
    }
    if (asset.mediaType !== MediaType.Image) {
      toast.error("Image slots only accept image files.");
      return;
    }
    const idx = pickerTarget.slotIndex;
    if (idx === PRODUCT_SLOT) {
      if (selectedUrls.has(asset.url) && productSlot?.url !== asset.url) {
        toast.error("This image is already in a slot.");
        return;
      }
      setProductSlot(asset);
    } else {
      const extraIdx = idx - 1;
      if (extraIdx < 0 || extraIdx >= SOCIAL_POST_MAX_EXTRAS) return;
      if (selectedUrls.has(asset.url) && extraSlots[extraIdx]?.url !== asset.url) {
        toast.error("This image is already in a slot.");
        return;
      }
      setExtraSlots((prev) => {
        const n = [...prev];
        n[extraIdx] = asset;
        return n;
      });
    }
    closePicker();
  }

  async function handleGenerate() {
    if (!productSlot) return;
    try {
      const { prompt, references } = buildSocialPostPrompt({
        productUrl: productSlot.url,
        extraUrls: filledExtras.map((s) => s.url),
        platform,
        style,
        direction,
      });
      await createJob({
        productWorkbenchId: workbenchId,
        type: GenerationJobType.Image,
        textPrompt: prompt,
        references,
      });
      toast.success("Social Media Post generation started");
      router.push(`/brands/${brandId}/product-workbench/${workbenchId}/manage?tab=jobs`);
    } catch {
      toast.error("Generation failed. Please try again.");
    }
  }

  return {
    productSlot,
    extraSlots,
    platform,
    style,
    direction,
    filledExtras,
    canGenerate,
    isSubmitting,
    handleGenerate,
    pickerTarget,
    openPicker,
    closePicker,
    handleAssetSelect,
    uploadOpen,
    setUploadOpen,
    setProductSlot,
    clearExtra,
    handlePlatformChange,
    setStyle,
    setDirection,
    selectedUrls,
    sourceAspect,
    autoMatched,
  };
}
