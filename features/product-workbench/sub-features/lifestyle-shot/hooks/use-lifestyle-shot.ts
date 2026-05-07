"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { useCreateProductWorkbenchGenerationJob } from "@/features/product-workbench/hooks/use-product-workbench-generation-job";
import { GenerationJobType, MediaType } from "@/features/product-workbench/types";
import { buildLifestyleShotPrompt } from "@/features/product-workbench/utils/build-lifestyle-shot-prompt";
import type { PickerTarget, SlotAsset } from "../../shared/types/workbench-slot.types";
import { LIFESTYLE_MAX_EXTRAS, type LifestyleLighting, type LifestyleVibe } from "../types/lifestyle-shot.types";

interface UseLifestyleShotProps {
  workbenchId: number;
  brandId: number;
}

// Slot indexing convention: 0 = product, 1 = scene, 2..N = extras (offset by 2)
const PRODUCT_SLOT = 0;
const SCENE_SLOT = 1;

export function useLifestyleShot({ workbenchId, brandId }: UseLifestyleShotProps) {
  const router = useRouter();
  const { mutateAsync: createJob, isPending: isCreating } = useCreateProductWorkbenchGenerationJob();

  const [productSlot, setProductSlot] = useState<SlotAsset | null>(null);
  const [sceneSlot, setSceneSlot] = useState<SlotAsset | null>(null);
  const [extraSlots, setExtraSlots] = useState<(SlotAsset | null)[]>(Array(LIFESTYLE_MAX_EXTRAS).fill(null));
  const [vibe, setVibe] = useState<LifestyleVibe>("auto");
  const [lighting, setLighting] = useState<LifestyleLighting>("auto");
  const [direction, setDirection] = useState("");
  const [uploadOpen, setUploadOpen] = useState(false);
  const [pickerTarget, setPickerTarget] = useState<PickerTarget | null>(null);

  const filledExtras = extraSlots.filter(Boolean) as SlotAsset[];
  const canGenerate = !!productSlot;
  const isSubmitting = isCreating;

  const selectedUrls = new Set<string>([
    ...(productSlot ? [productSlot.url] : []),
    ...(sceneSlot ? [sceneSlot.url] : []),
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
    } else if (idx === SCENE_SLOT) {
      if (selectedUrls.has(asset.url) && sceneSlot?.url !== asset.url) {
        toast.error("This image is already in a slot.");
        return;
      }
      setSceneSlot(asset);
    } else {
      const extraIdx = idx - 2;
      if (extraIdx < 0 || extraIdx >= LIFESTYLE_MAX_EXTRAS) return;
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
      const { prompt, references } = buildLifestyleShotPrompt({
        productUrl: productSlot.url,
        sceneUrl: sceneSlot?.url,
        extraUrls: filledExtras.map((s) => s.url),
        vibe,
        lighting,
        direction,
      });
      await createJob({
        productWorkbenchId: workbenchId,
        type: GenerationJobType.Image,
        textPrompt: prompt,
        references,
      });
      toast.success("Lifestyle Shot generation started");
      router.push(`/brands/${brandId}/product-workbench/${workbenchId}/manage?tab=jobs`);
    } catch {
      toast.error("Generation failed. Please try again.");
    }
  }

  return {
    productSlot,
    sceneSlot,
    extraSlots,
    vibe,
    lighting,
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
    setSceneSlot,
    clearExtra,
    setVibe,
    setLighting,
    setDirection,
    selectedUrls,
  };
}
