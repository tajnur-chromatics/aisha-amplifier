"use client";

import type { SVGProps } from "react";
import FacebookLogo from "@/assets/logos/facebook";
import InstagramLogo from "@/assets/logos/instagram";
import TikTokLogo from "@/assets/logos/tiktok";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { ConnectedPageOption } from "../hooks/use-connected-pages-options";

const PLATFORM_ICONS: Record<string, React.ComponentType<SVGProps<SVGSVGElement>>> = {
  facebook: FacebookLogo,
  instagram: InstagramLogo,
  tiktok: TikTokLogo,
};

interface PageAvatarProps {
  page: ConnectedPageOption;
  showName?: boolean;
}

export function PageAvatar({ page, showName = true }: PageAvatarProps) {
  const PlatformIcon = PLATFORM_ICONS[page.platform];
  const sanitizedName = page.pageName.replace(/^@/, "").trim();
  const initial = sanitizedName.charAt(0).toUpperCase() || "?";

  return (
    <div className="flex items-center gap-3">
      <div className="relative shrink-0">
        <Avatar className="h-6 w-6">
          <AvatarImage src={page.avatarUrl ?? undefined} alt={page.pageName} />
          <AvatarFallback className="text-[10px] bg-muted">{initial}</AvatarFallback>
        </Avatar>
        <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-white dark:bg-black flex items-center justify-center shadow-sm">
          {PlatformIcon && <PlatformIcon className="w-2.5 h-2.5" />}
        </div>
      </div>
      {showName && <span className="text-muted-foreground">{page.pageName}</span>}
    </div>
  );
}
