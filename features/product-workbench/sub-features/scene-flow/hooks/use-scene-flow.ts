"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useCreateProductWorkbenchGenerationJob } from "@/features/product-workbench/hooks/use-product-workbench-generation-job";
import { GenerationJobType, MediaType } from "@/features/product-workbench/types";
import { buildSceneFlowPrompt } from "@/features/product-workbench/utils/build-scene-flow-prompt";
import type { PickerTarget, SlotAsset } from "../../shared/types/workbench-slot.types";
import {
  SCENE_FLOW_MAX_DURATION,
  SCENE_FLOW_MAX_IMAGES,
  SCENE_FLOW_MIN_DURATION,
  SCENE_FLOW_SECONDS_PER_KEYFRAME,
} from "../types/scene-flow.types";

interface UseSceneFlowProps {
  workbenchId: number;
  brandId: number;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function useSceneFlow({ workbenchId, brandId }: UseSceneFlowProps) {
  const router = useRouter();
  const { mutateAsync: createJob, isPending: isCreating } = useCreateProductWorkbenchGenerationJob();

  const [keyframes, setKeyframes] = useState<(SlotAsset | null)[]>(Array(SCENE_FLOW_MAX_IMAGES).fill(null));
  const [direction, setDirection] = useState("");
  const [duration, setDuration] = useState(SCENE_FLOW_MIN_DURATION);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [pickerTarget, setPickerTarget] = useState<PickerTarget | null>(null);

  const userAdjustedRef = useRef(false);

  const filledKeyframes = keyframes.filter(Boolean) as SlotAsset[];
  const canGenerate = filledKeyframes.length >= 2;
  const isSubmitting = isCreating;
  const suggestedDuration = clamp(
    filledKeyframes.length * SCENE_FLOW_SECONDS_PER_KEYFRAME,
    SCENE_FLOW_MIN_DURATION,
    SCENE_FLOW_MAX_DURATION,
  );

  useEffect(() => {
    if (!userAdjustedRef.current) {
      setDuration(suggestedDuration);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filledKeyframes.length]);

  useEffect(() => {
    userAdjustedRef.current = false;
  }, [filledKeyframes.length]);

  const selectedUrls = new Set(filledKeyframes.map((k) => k.url));

  // Delete keyframe at idx and shift subsequent keyframes left to close the gap
  function handleClearKeyframe(idx: number) {
    setKeyframes((prev) => {
      const n = [...prev];
      n.splice(idx, 1);
      n.push(null);
      return n;
    });
  }

  function moveKeyframe(from: number, to: number) {
    if (from === to) return;
    if (from < 0 || to < 0 || from >= keyframes.length || to >= keyframes.length) return;
    if (!keyframes[from] || !keyframes[to]) return;
    setKeyframes((prev) => {
      const n = [...prev];
      [n[from], n[to]] = [n[to], n[from]];
      return n;
    });
  }

  function openPicker(target: PickerTarget) {
    if (target.kind !== "image") return;
    const idx = target.slotIndex;
    if (idx > 0 && !keyframes[idx - 1]) {
      toast.error("Fill slots in order — add to the next available slot.");
      return;
    }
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
      toast.error("Scene Flow only accepts images.");
      return;
    }
    const idx = pickerTarget.slotIndex;
    if (selectedUrls.has(asset.url) && keyframes[idx]?.url !== asset.url) {
      toast.error("This image is already in a slot.");
      return;
    }
    setKeyframes((prev) => {
      const n = [...prev];
      n[idx] = asset;
      return n;
    });
    closePicker();
  }

  function handleDurationChange(value: number) {
    userAdjustedRef.current = true;
    setDuration(value);
  }

  async function handleGenerate() {
    if (filledKeyframes.length < 2) return;
    try {
      const prompt = buildSceneFlowPrompt(filledKeyframes.length);
      const textPrompt = direction.trim() ? `${prompt}\n\nAdditional direction: ${direction.trim()}` : prompt;
      const references = filledKeyframes.map((k) => ({ type: MediaType.Image, url: k.url }));

      await createJob({
        productWorkbenchId: workbenchId,
        type: GenerationJobType.Video,
        textPrompt,
        references,
        durationSeconds: duration,
      });
      toast.success("Scene Flow generation started");
      router.push(`/brands/${brandId}/product-workbench/${workbenchId}/manage?tab=jobs`);
    } catch {
      toast.error("Generation failed. Please try again.");
    }
  }

  return {
    keyframes,
    direction,
    setDirection,
    duration,
    setDuration: handleDurationChange,
    filledKeyframes,
    suggestedDuration,
    canGenerate,
    isSubmitting,
    handleGenerate,
    handleClearKeyframe,
    moveKeyframe,
    pickerTarget,
    openPicker,
    closePicker,
    handleAssetSelect,
    uploadOpen,
    setUploadOpen,
    selectedUrls,
  };
}
