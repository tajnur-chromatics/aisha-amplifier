import FacebookLogo from "@/assets/logos/facebook";
import InstagramLogo from "@/assets/logos/instagram";
import TikTokColorfulLogo from "@/assets/logos/tiktok-colorful";

export const PlatformIcon = ({ platform }: { platform: string }) => {
  const normalized = platform.toLowerCase();
  if (normalized === "facebook") return <FacebookLogo className="w-4 h-4" />;
  if (normalized === "instagram") return <InstagramLogo className="w-4 h-4" />;
  if (normalized === "tiktok") return <TikTokColorfulLogo className="w-4 h-4" />;
  return <span className="text-xs text-muted-foreground capitalize">{platform}</span>;
};
