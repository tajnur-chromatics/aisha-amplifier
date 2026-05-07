"use client";

import { notFound, useRouter } from "next/navigation";
import { use } from "react";
import { UploadAssetDialog } from "@/features/product-workbench/components/upload-asset-dialog";
import {
  LifestyleShotControls,
  LifestyleShotDropZones,
  LifestyleShotHeader,
  useLifestyleShot,
} from "@/features/product-workbench/sub-features/lifestyle-shot";
import {
  useControlsPanelOpen,
  WorkbenchAssetPicker,
  WorkbenchJobShell,
  WorkbenchPanelToggle,
} from "@/features/product-workbench/sub-features/shared";

export default function LifestyleShotPage({ params }: { params: Promise<{ brandId: string; workbenchId: string }> }) {
  const { brandId, workbenchId } = use(params);
  const brandIdNum = Number(brandId);
  const workbenchIdNum = Number(workbenchId);
  if (Number.isNaN(brandIdNum) || Number.isNaN(workbenchIdNum)) notFound();
  const router = useRouter();

  const {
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
    setProductSlot,
    setSceneSlot,
    clearExtra,
    setVibe,
    setLighting,
    setDirection,
    selectedUrls,
    uploadOpen,
    setUploadOpen,
  } = useLifestyleShot({ workbenchId: workbenchIdNum, brandId: brandIdNum });

  const { open: panelOpen, toggle: togglePanel } = useControlsPanelOpen();

  const controls = (
    <LifestyleShotControls
      vibe={vibe}
      setVibe={setVibe}
      lighting={lighting}
      setLighting={setLighting}
      direction={direction}
      setDirection={setDirection}
    />
  );

  return (
    <WorkbenchJobShell
      panelOpen={panelOpen}
      header={
        <LifestyleShotHeader
          onBack={() => router.back()}
          canGenerate={canGenerate}
          isSubmitting={isSubmitting}
          onGenerate={handleGenerate}
          panelToggle={<WorkbenchPanelToggle open={panelOpen} onToggle={togglePanel} />}
        />
      }
      dropZones={
        <LifestyleShotDropZones
          productSlot={productSlot}
          sceneSlot={sceneSlot}
          extraSlots={extraSlots}
          filledExtras={filledExtras}
          onClearProduct={() => setProductSlot(null)}
          onClearScene={() => setSceneSlot(null)}
          onClearExtra={clearExtra}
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
          mediaTypeFilter="image"
          onSelect={handleAssetSelect}
        />
      }
      uploadDialog={<UploadAssetDialog open={uploadOpen} onOpenChange={setUploadOpen} workbenchId={workbenchIdNum} />}
    />
  );
}
