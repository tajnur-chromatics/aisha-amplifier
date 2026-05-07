"use client";

import { ImageDropSlot, SectionLabel } from "../../shared";
import type { PickerTarget, SlotAsset } from "../../shared/types/workbench-slot.types";
import { LIFESTYLE_MAX_EXTRAS } from "../types/lifestyle-shot.types";

interface LifestyleShotDropZonesProps {
  productSlot: SlotAsset | null;
  sceneSlot: SlotAsset | null;
  extraSlots: (SlotAsset | null)[];
  filledExtras: SlotAsset[];
  onClearProduct: () => void;
  onClearScene: () => void;
  onClearExtra: (index: number) => void;
  onPickAt: (target: PickerTarget) => void;
}

export function LifestyleShotDropZones({
  productSlot,
  sceneSlot,
  extraSlots,
  filledExtras,
  onClearProduct,
  onClearScene,
  onClearExtra,
  onPickAt,
}: LifestyleShotDropZonesProps) {
  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-6xl mx-auto">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-5">
        <SectionLabel title="Your Product" hint="The hero of the shot. Keep it sharp." />
        <SectionLabel title="Lifestyle Scene" hint="Optional. Leave empty and we'll pick one." />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-5">
        <ImageDropSlot
          testId="product-slot"
          asset={productSlot}
          variant="main"
          label="Your product"
          hint="Tap to pick an image"
          onClear={onClearProduct}
          onTap={() => onPickAt({ kind: "image", slotIndex: 0 })}
        />
        <ImageDropSlot
          testId="scene-slot"
          asset={sceneSlot}
          variant="main"
          label="Lifestyle scene (optional)"
          hint="Tap to pick an image"
          onClear={onClearScene}
          onTap={() => onPickAt({ kind: "image", slotIndex: 1 })}
        />
      </div>

      <div className="space-y-2.5">
        <SectionLabel
          title="Additional Product Angles"
          hint={
            filledExtras.length > 0
              ? `${filledExtras.length} of ${LIFESTYLE_MAX_EXTRAS} optional angles added`
              : "Optional. More angles help us nail the product's shape."
          }
        />
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {Array.from({ length: LIFESTYLE_MAX_EXTRAS }).map((_, idx) => (
            <ImageDropSlot
              key={idx}
              testId={`extra-slot-${idx}`}
              asset={extraSlots[idx]}
              variant="extra"
              onClear={() => onClearExtra(idx)}
              onTap={() => onPickAt({ kind: "image", slotIndex: idx + 2 })}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
