import type { SlotAsset } from "../../shared/types/workbench-slot.types";

export const UGC_MAX_EXTRAS = 3;

export const UGC_SETTINGS = [
  { value: "auto", label: "Auto" },
  { value: "bathroom", label: "Bathroom mirror" },
  { value: "outdoor", label: "Outdoor street" },
  { value: "desk", label: "Creator desk" },
  { value: "kitchen", label: "Kitchen counter" },
  { value: "cafe", label: "Cafe table" },
  { value: "custom", label: "Custom (use reference image)" },
] as const;

export const UGC_SKIN_TONES = [
  { value: "auto", label: "Auto" },
  { value: "light", label: "Light" },
  { value: "medium", label: "Medium" },
  { value: "olive", label: "Olive" },
  { value: "brown", label: "Brown" },
  { value: "dark", label: "Dark" },
] as const;

export const UGC_COMPOSITIONS = [
  { value: "auto", label: "Auto" },
  { value: "closeup", label: "Close-up at arm's length" },
  { value: "wide", label: "Wide showing setting" },
  { value: "flatlay", label: "Top-down flatlay with hand" },
] as const;

export type UgcSetting = (typeof UGC_SETTINGS)[number]["value"];
export type UgcSkinTone = (typeof UGC_SKIN_TONES)[number]["value"];
export type UgcComposition = (typeof UGC_COMPOSITIONS)[number]["value"];

export function parseUgcSetting(v: string): UgcSetting {
  return (UGC_SETTINGS.find((s) => s.value === v)?.value ?? "auto") as UgcSetting;
}
export function parseUgcSkinTone(v: string): UgcSkinTone {
  return (UGC_SKIN_TONES.find((s) => s.value === v)?.value ?? "auto") as UgcSkinTone;
}
export function parseUgcComposition(v: string): UgcComposition {
  return (UGC_COMPOSITIONS.find((s) => s.value === v)?.value ?? "auto") as UgcComposition;
}

export interface HandheldUgcState {
  productSlot: SlotAsset | null;
  refSlot: SlotAsset | null;
  extraSlots: (SlotAsset | null)[];
  setting: UgcSetting;
  skinTone: UgcSkinTone;
  composition: UgcComposition;
  direction: string;
}
