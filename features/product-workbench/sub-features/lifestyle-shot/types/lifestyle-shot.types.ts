import type { SlotAsset } from "../../shared/types/workbench-slot.types";

export const LIFESTYLE_MAX_EXTRAS = 3;

export const LIFESTYLE_VIBES = [
  { value: "auto", label: "Auto" },
  { value: "cafe", label: "Cafe" },
  { value: "home", label: "Home Interior" },
  { value: "outdoor", label: "Outdoor / Nature" },
  { value: "gym", label: "Gym & Fitness" },
  { value: "office", label: "Office / Workspace" },
  { value: "custom", label: "Custom (use scene image)" },
] as const;

export const LIFESTYLE_LIGHTING = [
  { value: "auto", label: "Auto" },
  { value: "natural", label: "Natural daylight" },
  { value: "golden", label: "Golden hour" },
  { value: "soft-indoor", label: "Soft indoor" },
  { value: "studio", label: "Studio" },
] as const;

export type LifestyleVibe = (typeof LIFESTYLE_VIBES)[number]["value"];
export type LifestyleLighting = (typeof LIFESTYLE_LIGHTING)[number]["value"];

export function parseLifestyleVibe(v: string): LifestyleVibe {
  return (LIFESTYLE_VIBES.find((s) => s.value === v)?.value ?? "auto") as LifestyleVibe;
}
export function parseLifestyleLighting(v: string): LifestyleLighting {
  return (LIFESTYLE_LIGHTING.find((s) => s.value === v)?.value ?? "auto") as LifestyleLighting;
}

export interface LifestyleShotState {
  productSlot: SlotAsset | null;
  sceneSlot: SlotAsset | null;
  extraSlots: (SlotAsset | null)[];
  vibe: LifestyleVibe;
  lighting: LifestyleLighting;
  direction: string;
}
