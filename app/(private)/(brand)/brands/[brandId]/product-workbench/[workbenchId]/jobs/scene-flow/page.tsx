"use client";

import { useRouter } from "next/navigation";
import { use } from "react";
import { UploadAssetDialog } from "@/features/product-workbench/components/upload-asset-dialog";
import {
  SceneFlowControls,
  SceneFlowHeader,
  SceneFlowKeyframeZones,
  useSceneFlow,
} from "@/features/product-workbench/sub-features/scene-flow";
import {
  useControlsPanelOpen,
  WorkbenchAssetPicker,
  WorkbenchJobShell,
  WorkbenchPanelToggle,
} from "@/features/product-workbench/sub-features/shared";

export default function SceneFlowPage({ params }: { params: Promise<{ brandId: string; workbenchId: string }> }) {
  const { brandId, workbenchId } = use(params);
  const brandIdNum = Number(brandId);
  const workbenchIdNum = Number(workbenchId);
  const router = useRouter();

  const {
    keyframes,
    direction,
    duration,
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
    setDirection,
    setDuration,
    selectedUrls,
    uploadOpen,
    setUploadOpen,
  } = useSceneFlow({ workbenchId: workbenchIdNum, brandId: brandIdNum });

  const { open: panelOpen, toggle: togglePanel } = useControlsPanelOpen();

  const controls = (
    <SceneFlowControls
      direction={direction}
      setDirection={setDirection}
      duration={duration}
      setDuration={setDuration}
      suggestedDuration={suggestedDuration}
      filledCount={filledKeyframes.length}
    />
  );

  return (
    <WorkbenchJobShell
      panelOpen={panelOpen}
      header={
        <SceneFlowHeader
          onBack={() => router.back()}
          canGenerate={canGenerate}
          isSubmitting={isSubmitting}
          onGenerate={handleGenerate}
          panelToggle={<WorkbenchPanelToggle open={panelOpen} onToggle={togglePanel} />}
        />
      }
      dropZones={
        <SceneFlowKeyframeZones
          keyframes={keyframes}
          filledKeyframes={filledKeyframes}
          onClearKeyframe={handleClearKeyframe}
          onPickAt={openPicker}
          onMoveKeyframe={moveKeyframe}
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
