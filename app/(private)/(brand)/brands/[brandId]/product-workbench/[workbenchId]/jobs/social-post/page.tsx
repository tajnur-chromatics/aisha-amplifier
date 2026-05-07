"use client";

import { notFound, useRouter } from "next/navigation";
import { use } from "react";
import { UploadAssetDialog } from "@/features/product-workbench/components/upload-asset-dialog";
import {
  useControlsPanelOpen,
  WorkbenchAssetPicker,
  WorkbenchJobShell,
  WorkbenchPanelToggle,
} from "@/features/product-workbench/sub-features/shared";
import {
  SocialPostControls,
  SocialPostDropZones,
  SocialPostHeader,
  useSocialPost,
} from "@/features/product-workbench/sub-features/social-post";

export default function SocialPostPage({ params }: { params: Promise<{ brandId: string; workbenchId: string }> }) {
  const { brandId, workbenchId } = use(params);
  const brandIdNum = Number(brandId);
  const workbenchIdNum = Number(workbenchId);
  if (Number.isNaN(brandIdNum) || Number.isNaN(workbenchIdNum)) notFound();
  const router = useRouter();

  const {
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
    setProductSlot,
    clearExtra,
    handlePlatformChange,
    setStyle,
    setDirection,
    selectedUrls,
    sourceAspect,
    autoMatched,
    uploadOpen,
    setUploadOpen,
  } = useSocialPost({ workbenchId: workbenchIdNum, brandId: brandIdNum });

  const { open: panelOpen, toggle: togglePanel } = useControlsPanelOpen();

  const controls = (
    <SocialPostControls
      platform={platform}
      onPlatformChange={handlePlatformChange}
      style={style}
      setStyle={setStyle}
      direction={direction}
      setDirection={setDirection}
      sourceAspect={sourceAspect}
      autoMatched={autoMatched}
    />
  );

  return (
    <WorkbenchJobShell
      panelOpen={panelOpen}
      header={
        <SocialPostHeader
          onBack={() => router.back()}
          canGenerate={canGenerate}
          isSubmitting={isSubmitting}
          onGenerate={handleGenerate}
          panelToggle={<WorkbenchPanelToggle open={panelOpen} onToggle={togglePanel} />}
        />
      }
      dropZones={
        <SocialPostDropZones
          productSlot={productSlot}
          extraSlots={extraSlots}
          filledExtras={filledExtras}
          onClearProduct={() => setProductSlot(null)}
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
