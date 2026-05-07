import { MediaType } from "@/features/product-workbench/types";

export interface SlotAsset {
  url: string;
  mediaType: MediaType;
}

export type PickerTarget =
  | { kind: "image"; slotIndex: number }
  | { kind: "video"; slotIndex?: number }
  | { kind: "audio"; slotIndex?: number };

export type PickerMediaType = "image" | "video" | "audio";

export function pickerKindToMediaType(kind: PickerTarget["kind"]): PickerMediaType {
  return kind;
}
