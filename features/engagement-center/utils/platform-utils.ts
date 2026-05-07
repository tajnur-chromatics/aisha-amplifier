import FacebookLogo from "@/assets/logos/facebook";
import InstagramLogo from "@/assets/logos/instagram";
import TikTokLogo from "@/assets/logos/tiktok";

export const getPlatformLogo = (platform: string) => {
  switch (platform?.toLowerCase()) {
    case "facebook":
      return FacebookLogo;
    case "instagram":
      return InstagramLogo;
    case "tiktok":
      return TikTokLogo;
    default:
      return FacebookLogo;
  }
};
