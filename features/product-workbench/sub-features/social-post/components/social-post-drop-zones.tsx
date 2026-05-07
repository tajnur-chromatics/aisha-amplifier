"use client";

import { ImageDropSlot, SectionLabel } from "../../shared";
import type { PickerTarget, SlotAsset } from "../../shared/types/workbench-slot.types";
import { SOCIAL_POST_MAX_EXTRAS } from "../types/social-post.types";

interface SocialPostDropZonesProps {
  productSlot: SlotAsset | null;
  extraSlots: (SlotAsset | null)[];
  filledExtras: SlotAsset[];
  onClearProduct: () => void;
  onClearExtra: (index: number) => void;
  onPickAt: (target: PickerTarget) => void;
}

export function SocialPostDropZones({
  productSlot,
  extraSlots,
  filledExtras,
  onClearProduct,
  onClearExtra,
  onPickAt,
}: SocialPostDropZonesProps) {
  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-4xl mx-auto">
      <div>
        <SectionLabel title="Your Product" hint="The product. The ad scene gets built around it." />
      </div>

      <div className="grid grid-cols-1 max-w-[280px] mx-auto">
        <ImageDropSlot
          testId="product-slot"
          asset={productSlot}
          variant="main"
          label="Your product"
          hint="Tap to pick an image"
          onClear={onClearProduct}
          onTap={() => onPickAt({ kind: "image", slotIndex: 0 })}
        />
      </div>

      <div className="space-y-2.5">
        <SectionLabel
          title="Brand & Mood References"
          hint={
            filledExtras.length > 0
              ? `${filledExtras.length} of ${SOCIAL_POST_MAX_EXTRAS} optional refs added`
              : "Optional. Brand colors, prior posts, or mood images."
          }
        />
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {Array.from({ length: SOCIAL_POST_MAX_EXTRAS }).map((_, idx) => (
            <ImageDropSlot
              key={idx}
              testId={`extra-slot-${idx}`}
              asset={extraSlots[idx]}
              variant="extra"
              onClear={() => onClearExtra(idx)}
              onTap={() => onPickAt({ kind: "image", slotIndex: idx + 1 })}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
