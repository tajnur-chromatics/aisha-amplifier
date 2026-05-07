import InstagramLogo from "@/assets/logos/instagram";
import FacebookLogo from "@/assets/logos/facebook";
import TikTokLogo from "@/assets/logos/tiktok";
import type { PlatformKey } from "@/features/aisha-scheduler/types/schedule.types";
import type { PostType } from "@/features/scheduling/types";

export const PLATFORM_CONFIG: Record<
  PlatformKey,
  { label: string; icon: React.ComponentType<{ className?: string }> }
> = {
  facebook: { label: "Facebook", icon: FacebookLogo },
  instagram: { label: "Instagram", icon: InstagramLogo },
  tiktok: { label: "TikTok", icon: TikTokLogo },
};

export const PLATFORM_OPTIONS_BY_POST_TYPE: Record<PostType, PlatformKey[]> = {
  Post: ["facebook"],
  Image: ["facebook", "instagram"],
  Reel: ["facebook", "instagram", "tiktok"],
};
