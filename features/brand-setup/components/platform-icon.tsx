import { Image as ImageIcon } from "lucide-react";

import FacebookIcon from "@/assets/images/home/facebook-icon";
import InstagramIcon from "@/assets/images/home/instagram-icon";
import TikTokLogo from "@/assets/logos/tiktok";

export function PlatformIcon({ platform }: { platform: string }) {
  const p = platform.toLowerCase();
  if (p.includes("instagram")) {
    return <InstagramIcon width={30} height={30} />;
  }
  if (p.includes("facebook")) {
    return <FacebookIcon width={30} height={30} />;
  }
  if (p.includes("tiktok")) {
    return <TikTokLogo className="w-4 h-4 text-black dark:text-gray-200" />;
  }
  return <ImageIcon className="w-4 h-4 text-muted-foreground" />;
}
