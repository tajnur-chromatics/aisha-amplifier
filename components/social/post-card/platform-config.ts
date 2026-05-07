import FacebookLogo from "@/assets/logos/facebook";
import InstagramLogo from "@/assets/logos/instagram";
import TikTokLogo from "@/assets/logos/tiktok";
import YouTubeLogo from "@/assets/logos/youtube";
import XLogo from "@/assets/logos/x";
import { PlatformConfig, SocialPlatform } from "./types";

export const PLATFORM_CONFIG: Record<SocialPlatform, PlatformConfig> = {
  facebook: {
    id: "facebook",
    displayName: "Facebook",
    Logo: FacebookLogo,
    avatarClass: "bg-blue-600",
    captionPosition: "before-media",
  },
  instagram: {
    id: "instagram",
    displayName: "Instagram",
    Logo: InstagramLogo,
    avatarClass: "bg-gradient-to-br from-purple-500 to-pink-500",
    captionPosition: "after-media",
  },
  tiktok: {
    id: "tiktok",
    displayName: "TikTok",
    Logo: TikTokLogo,
    avatarClass: "bg-black dark:bg-white",
    captionPosition: "after-media",
  },
  youtube: {
    id: "youtube",
    displayName: "YouTube",
    Logo: YouTubeLogo,
    avatarClass: "bg-red-600",
    captionPosition: "after-media",
  },
  x: {
    id: "x",
    displayName: "X",
    Logo: XLogo,
    avatarClass: "bg-black dark:bg-white",
    captionPosition: "before-media",
  },
};

export function getPlatformConfig(platform: SocialPlatform): PlatformConfig {
  return PLATFORM_CONFIG[platform] ?? PLATFORM_CONFIG.instagram;
}
