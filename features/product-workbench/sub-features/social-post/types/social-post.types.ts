import type { SlotAsset } from "../../shared/types/workbench-slot.types";

export const SOCIAL_POST_MAX_EXTRAS = 3;

export interface SocialPostPlatformOption {
  value: SocialPostPlatform;
  label: string;
  aspectRatio: string;
  ratio: number;
}

export const SOCIAL_POST_PLATFORMS = [
  { value: "instagram-square", label: "Instagram (1:1)", aspectRatio: "1:1", ratio: 1 },
  { value: "instagram-story", label: "Instagram Story (9:16)", aspectRatio: "9:16", ratio: 9 / 16 },
  { value: "facebook", label: "Facebook (1.91:1)", aspectRatio: "1.91:1", ratio: 1.91 },
  { value: "linkedin", label: "LinkedIn (1.91:1)", aspectRatio: "1.91:1", ratio: 1.91 },
  { value: "pinterest", label: "Pinterest (2:3)", aspectRatio: "2:3", ratio: 2 / 3 },
] as const satisfies readonly SocialPostPlatformOption[];

export type SocialPostPlatform = "instagram-square" | "instagram-story" | "facebook" | "linkedin" | "pinterest";

export const SOCIAL_POST_STYLES = [
  { value: "auto", label: "Auto" },
  { value: "splash", label: "Dynamic Splash / Hero" },
  { value: "minimal", label: "Minimal & Clean" },
  { value: "bold", label: "Bold & Punchy" },
  { value: "editorial", label: "Editorial" },
  { value: "lifestyle", label: "Vibrant Lifestyle" },
  { value: "luxe", label: "Premium Luxe" },
] as const;

export type SocialPostStyle = (typeof SOCIAL_POST_STYLES)[number]["value"];

export function closestPlatform(ratio: number): SocialPostPlatform {
  let bestValue: SocialPostPlatform = SOCIAL_POST_PLATFORMS[0].value;
  let bestDelta = Math.abs(SOCIAL_POST_PLATFORMS[0].ratio - ratio);
  for (const p of SOCIAL_POST_PLATFORMS) {
    const d = Math.abs(p.ratio - ratio);
    if (d < bestDelta) {
      bestDelta = d;
      bestValue = p.value;
    }
  }
  return bestValue;
}

export function platformOption(value: SocialPostPlatform): SocialPostPlatformOption {
  return SOCIAL_POST_PLATFORMS.find((p) => p.value === value) ?? SOCIAL_POST_PLATFORMS[0];
}

export function parseSocialPostPlatform(v: string): SocialPostPlatform {
  return (SOCIAL_POST_PLATFORMS.find((p) => p.value === v)?.value ??
    SOCIAL_POST_PLATFORMS[0].value) as SocialPostPlatform;
}

export function parseSocialPostStyle(v: string): SocialPostStyle {
  return (SOCIAL_POST_STYLES.find((s) => s.value === v)?.value ?? "auto") as SocialPostStyle;
}

export interface SocialPostState {
  productSlot: SlotAsset | null;
  extraSlots: (SlotAsset | null)[];
  platform: SocialPostPlatform;
  style: SocialPostStyle;
  direction: string;
}
