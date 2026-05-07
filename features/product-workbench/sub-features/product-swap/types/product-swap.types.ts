import type { SlotAsset } from "../../shared/types/workbench-slot.types";

export interface ProductSwapState {
  videoSlot: SlotAsset | null;
  imageSlots: (SlotAsset | null)[];
  direction: string;
  duration: number;
}
