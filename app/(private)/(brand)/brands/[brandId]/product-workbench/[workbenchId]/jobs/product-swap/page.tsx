"use client";

import { useRouter } from "next/navigation";
import { use } from "react";
import { UploadAssetDialog } from "@/features/product-workbench/components/upload-asset-dialog";
import {
  ProductSwapControls,
  ProductSwapDropZones,
  ProductSwapHeader,
  useProductSwap,
} from "@/features/product-workbench/sub-features/product-swap";
import {
  useControlsPanelOpen,
  WorkbenchAssetPicker,
  WorkbenchJobShell,
  WorkbenchPanelToggle,
} from "@/features/product-workbench/sub-features/shared";

export default function ProductSwapPage({ params }: { params: Promise<{ brandId: string; workbenchId: string }> }) {
  const { brandId, workbenchId } = use(params);
  const brandIdNum = Number(brandId);
  const workbenchIdNum = Number(workbenchId);
  const router = useRouter();

  const {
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
    clearVideo,
    setImageSlots,
    setDirection,
    setDuration,
    selectedUrls,
    uploadOpen,
    setUploadOpen,
  } = useProductSwap({ workbenchId: workbenchIdNum, brandId: brandIdNum });

  const { open: panelOpen, toggle: togglePanel } = useControlsPanelOpen();
  const pickerMediaType = pickerTarget?.kind === "video" ? "video" : "image";

  const controls = (
    <ProductSwapControls
      direction={direction}
      setDirection={setDirection}
      duration={duration}
      setDuration={setDuration}
    />
  );

  return (
    <WorkbenchJobShell
      panelOpen={panelOpen}
      header={
        <ProductSwapHeader
          onBack={() => router.back()}
          canGenerate={canGenerate}
          isSubmitting={isSubmitting}
          onGenerate={handleGenerate}
          disabledReason={disabledReason}
          panelToggle={<WorkbenchPanelToggle open={panelOpen} onToggle={togglePanel} />}
        />
      }
      dropZones={
        <ProductSwapDropZones
          videoSlot={videoSlot}
          videoDurationSec={videoDurationSec}
          videoError={videoError}
          imageSlots={imageSlots}
          filledImages={filledImages}
          onClearVideo={clearVideo}
          onClearImage={(idx) =>
            setImageSlots((p) => {
              const n = [...p];
              n[idx] = null;
              return n;
            })
          }
          onPickAt={openPicker}
        />
      }
      controls={controls}
      picker={
        <WorkbenchAssetPicker
          open={pickerTarget !== null}
          onOpenChange={(o) => {
            if (!o) closePicker();
          }}
          workbenchId={workbenchIdNum}
          brandId={brandIdNum}
          selectedUrls={selectedUrls}
          mediaTypeFilter={pickerMediaType}
          onSelect={handleAssetSelect}
        />
      }
      uploadDialog={<UploadAssetDialog open={uploadOpen} onOpenChange={setUploadOpen} workbenchId={workbenchIdNum} />}
    />
  );
}
