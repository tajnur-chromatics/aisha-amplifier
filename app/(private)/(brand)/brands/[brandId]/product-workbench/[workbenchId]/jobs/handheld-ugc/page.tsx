"use client";

import { notFound, useRouter } from "next/navigation";
import { use } from "react";
import { UploadAssetDialog } from "@/features/product-workbench/components/upload-asset-dialog";
import {
  HandheldUgcControls,
  HandheldUgcDropZones,
  HandheldUgcHeader,
  useHandheldUgc,
} from "@/features/product-workbench/sub-features/handheld-ugc";
import {
  useControlsPanelOpen,
  WorkbenchAssetPicker,
  WorkbenchJobShell,
  WorkbenchPanelToggle,
} from "@/features/product-workbench/sub-features/shared";

export default function HandheldUgcPage({ params }: { params: Promise<{ brandId: string; workbenchId: string }> }) {
  const { brandId, workbenchId } = use(params);
  const brandIdNum = Number(brandId);
  const workbenchIdNum = Number(workbenchId);
  if (Number.isNaN(brandIdNum) || Number.isNaN(workbenchIdNum)) notFound();
  const router = useRouter();

  const {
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
    setProductSlot,
    setRefSlot,
    clearExtra,
    setSetting,
    setSkinTone,
    setComposition,
    setDirection,
    selectedUrls,
    uploadOpen,
    setUploadOpen,
  } = useHandheldUgc({ workbenchId: workbenchIdNum, brandId: brandIdNum });

  const { open: panelOpen, toggle: togglePanel } = useControlsPanelOpen();

  const controls = (
    <HandheldUgcControls
      setting={setting}
      setSetting={setSetting}
      skinTone={skinTone}
      setSkinTone={setSkinTone}
      composition={composition}
      setComposition={setComposition}
      direction={direction}
      setDirection={setDirection}
    />
  );

  return (
    <WorkbenchJobShell
      panelOpen={panelOpen}
      header={
        <HandheldUgcHeader
          onBack={() => router.back()}
          canGenerate={canGenerate}
          isSubmitting={isSubmitting}
          onGenerate={handleGenerate}
          panelToggle={<WorkbenchPanelToggle open={panelOpen} onToggle={togglePanel} />}
        />
      }
      dropZones={
        <HandheldUgcDropZones
          productSlot={productSlot}
          refSlot={refSlot}
          extraSlots={extraSlots}
          filledExtras={filledExtras}
          onClearProduct={() => setProductSlot(null)}
          onClearRef={() => setRefSlot(null)}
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
