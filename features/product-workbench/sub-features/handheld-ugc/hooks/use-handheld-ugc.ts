"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { useCreateProductWorkbenchGenerationJob } from "@/features/product-workbench/hooks/use-product-workbench-generation-job";
import { GenerationJobType, MediaType } from "@/features/product-workbench/types";
import { buildHandheldUgcPrompt } from "@/features/product-workbench/utils/build-handheld-ugc-prompt";
import type { PickerTarget, SlotAsset } from "../../shared/types/workbench-slot.types";
import { UGC_MAX_EXTRAS, type UgcComposition, type UgcSetting, type UgcSkinTone } from "../types/handheld-ugc.types";

interface UseHandheldUgcProps {
  workbenchId: number;
  brandId: number;
}

const PRODUCT_SLOT = 0;
const REF_SLOT = 1;

export function useHandheldUgc({ workbenchId, brandId }: UseHandheldUgcProps) {
  const router = useRouter();
  const { mutateAsync: createJob, isPending: isCreating } = useCreateProductWorkbenchGenerationJob();

  const [productSlot, setProductSlot] = useState<SlotAsset | null>(null);
  const [refSlot, setRefSlot] = useState<SlotAsset | null>(null);
  const [extraSlots, setExtraSlots] = useState<(SlotAsset | null)[]>(Array(UGC_MAX_EXTRAS).fill(null));
  const [setting, setSetting] = useState<UgcSetting>("auto");
  const [skinTone, setSkinTone] = useState<UgcSkinTone>("auto");
  const [composition, setComposition] = useState<UgcComposition>("auto");
  const [direction, setDirection] = useState("");
  const [uploadOpen, setUploadOpen] = useState(false);
  const [pickerTarget, setPickerTarget] = useState<PickerTarget | null>(null);

  const filledExtras = extraSlots.filter(Boolean) as SlotAsset[];
  const canGenerate = !!productSlot;
  const isSubmitting = isCreating;

  const selectedUrls = new Set<string>([
    ...(productSlot ? [productSlot.url] : []),
    ...(refSlot ? [refSlot.url] : []),
    ...filledExtras.map((s) => s.url),
  ]);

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
    } else if (idx === REF_SLOT) {
      if (selectedUrls.has(asset.url) && refSlot?.url !== asset.url) {
        toast.error("This image is already in a slot.");
        return;
      }
      setRefSlot(asset);
    } else {
      const extraIdx = idx - 2;
      if (extraIdx < 0 || extraIdx >= UGC_MAX_EXTRAS) return;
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
      const { prompt, references } = buildHandheldUgcPrompt({
        productUrl: productSlot.url,
        refUrl: refSlot?.url,
        extraUrls: filledExtras.map((s) => s.url),
        setting,
        skinTone,
        composition,
        direction,
      });
      await createJob({
        productWorkbenchId: workbenchId,
        type: GenerationJobType.Image,
        textPrompt: prompt,
        references,
      });
      toast.success("Hand-Held UGC generation started");
      router.push(`/brands/${brandId}/product-workbench/${workbenchId}/manage?tab=jobs`);
    } catch {
      toast.error("Generation failed. Please try again.");
    }
  }

  return {
    productSlot,
    refSlot,
    extraSlots,
    setting,
    skinTone,
    composition,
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
    setRefSlot,
    clearExtra,
    setSetting,
    setSkinTone,
    setComposition,
    setDirection,
    selectedUrls,
  };
}
