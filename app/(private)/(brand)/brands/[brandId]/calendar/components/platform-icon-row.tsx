"use client";

import { cn } from "@/lib/utils";
import type { ExtendedPlatformType } from "../types";
import { PLATFORM_VIEW_PLATFORMS } from "../types";
import FacebookLogo from "@/assets/logos/facebook";
import InstagramLogo from "@/assets/logos/instagram";
import TikTokLogo from "@/assets/logos/tiktok";
import XLogo from "@/assets/logos/x";
import YoutubeLogo from "@/assets/logos/youtube";
import { Plus, X } from "lucide-react";
import { toast } from "sonner";

const COMING_SOON_PLATFORMS: ExtendedPlatformType[] = ["x", "youtube"];

interface PlatformIconRowProps {
  selectedPlatforms: ExtendedPlatformType[];
  onPlatformToggle: (platform: ExtendedPlatformType) => void;
}

const PLATFORM_LOGOS: Record<
  ExtendedPlatformType,
  React.ComponentType<{ className?: string }>
> = {
  facebook: FacebookLogo,
  instagram: InstagramLogo,
  tiktok: TikTokLogo,
  x: XLogo,
  youtube: YoutubeLogo,
};


// Custom icon sizes to ensure visual consistency across different logo aspect ratios
const PLATFORM_ICON_SIZES: Record<ExtendedPlatformType, string> = {
  facebook: "h-6 w-6",
  instagram: "h-5 w-5",
  tiktok: "h-5 w-5",
  x: "h-4 w-4", // X logo fills its viewBox fully, so slightly smaller
  youtube: "h-5 w-auto max-w-6", // YouTube has landscape aspect ratio
};


export function PlatformIconRow({
  selectedPlatforms,
  onPlatformToggle,
}: PlatformIconRowProps) {
  return (
    <div className="flex items-center gap-2">
      {PLATFORM_VIEW_PLATFORMS.map((platform) => {
        const Logo = PLATFORM_LOGOS[platform.id];
        const isActive = selectedPlatforms.includes(platform.id);
        const isComingSoon = COMING_SOON_PLATFORMS.includes(platform.id);

        return (
          <button
            key={platform.id}
            onClick={() => {
              if (isComingSoon) {
                toast.info(`${platform.label} is coming soon!`);
                return;
              }
              onPlatformToggle(platform.id);
            }}
            className={cn(
              "relative h-11 w-11 rounded-full flex items-center justify-center transition-all bg-white dark:bg-accent",
              isComingSoon
                ? "opacity-50 cursor-default border border-border"
                : isActive
                  ? "border-2 border-primary"
                  : "border border-border hover:bg-muted/50"
            )}
            title={isComingSoon ? `${platform.label} - Coming soon` : platform.label}
          >
            <Logo
              className={PLATFORM_ICON_SIZES[platform.id]}
            />
            {/* Badge: X (red) when selected, + (blue) when not */}
            {!isComingSoon && (
              <span className={cn(
                "absolute bottom-0 right-0 h-4 w-4 rounded-full flex items-center justify-center",
                isActive
                  ? "bg-white text-red-500 border border-red-500"
                  : "bg-info text-white"
              )}>
                {isActive ? (
                  <X className="h-2.5 w-2.5" />
                ) : (
                  <Plus className="h-2.5 w-2.5" />
                )}
              </span>
            )}
            {/* Soon label for coming soon platforms */}
            {isComingSoon && (
              <span className="absolute -bottom-[14px] left-1/2 -translate-x-1/2 text-[9px] text-muted-foreground whitespace-nowrap">
                Soon
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
