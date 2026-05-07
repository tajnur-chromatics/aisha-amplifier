"use client";

import { ImageDropSlot, SectionLabel } from "../../shared";
import type { PickerTarget, SlotAsset } from "../../shared/types/workbench-slot.types";
import { UGC_MAX_EXTRAS } from "../types/handheld-ugc.types";

interface HandheldUgcDropZonesProps {
  productSlot: SlotAsset | null;
  refSlot: SlotAsset | null;
  extraSlots: (SlotAsset | null)[];
  filledExtras: SlotAsset[];
  onClearProduct: () => void;
  onClearRef: () => void;
  onClearExtra: (index: number) => void;
  onPickAt: (target: PickerTarget) => void;
}

export function HandheldUgcDropZones({
  productSlot,
  refSlot,
  extraSlots,
  filledExtras,
  onClearProduct,
  onClearRef,
  onClearExtra,
  onPickAt,
}: HandheldUgcDropZonesProps) {
  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-6xl mx-auto">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-5">
        <SectionLabel title="Your Product" hint="The product the hand will hold." />
        <SectionLabel title="Hand or Setting Reference" hint="Optional. A pose or environment cue if you have one." />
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
          testId="ref-slot"
          asset={refSlot}
          variant="main"
          label="Hand or setting (optional)"
          hint="Tap to pick an image"
          onClear={onClearRef}
          onTap={() => onPickAt({ kind: "image", slotIndex: 1 })}
        />
      </div>

      <div className="space-y-2.5">
        <SectionLabel
          title="Additional Product Angles"
          hint={
            filledExtras.length > 0
              ? `${filledExtras.length} of ${UGC_MAX_EXTRAS} optional angles added`
              : "Optional. More angles help us nail the grip and proportions."
          }
        />
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {Array.from({ length: UGC_MAX_EXTRAS }).map((_, idx) => (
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
