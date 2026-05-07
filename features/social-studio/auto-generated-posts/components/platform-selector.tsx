"use client";

import FacebookLogo from "@/assets/logos/facebook";
import InstagramLogo from "@/assets/logos/instagram";
import TikTokLogo from "@/assets/logos/tiktok";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

export type PlatformType = "facebook" | "instagram" | "tiktok";

interface PlatformConfig {
  id: PlatformType;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const allPlatforms: PlatformConfig[] = [
  { id: "facebook", label: "Facebook", icon: FacebookLogo },
  { id: "instagram", label: "Instagram", icon: InstagramLogo },
  { id: "tiktok", label: "TikTok", icon: TikTokLogo },
];

interface PlatformSelectorProps<T extends PlatformType = PlatformType> {
  selectedPlatform: T;
  onPlatformChange: (platform: T) => void;
  disabledPlatforms?: PlatformType[];
  /** Which platforms to show. Defaults to all platforms */
  platforms?: T[];
}

export function PlatformSelector<T extends PlatformType = PlatformType>({
  selectedPlatform,
  onPlatformChange,
  disabledPlatforms = [],
  platforms,
}: PlatformSelectorProps<T>) {
  // Filter to only show specified platforms, or all if not specified
  const visiblePlatforms = platforms
    ? allPlatforms.filter((p) => (platforms as PlatformType[]).includes(p.id))
    : allPlatforms;

  const selectedConfig = visiblePlatforms.find((p) => p.id === selectedPlatform);
  const SelectedIcon = selectedConfig?.icon;

  return (
    <>
      {/* Mobile/tablet: Select Dropdown */}
      <div className="lg:hidden w-full">
        <Select value={selectedPlatform} onValueChange={(value) => onPlatformChange(value as T)}>
          <SelectTrigger className="w-fit rounded-full h-11! p-3 glossy text-secondary-foreground cursor-pointer bg-white/35 hover:bg-white/60 dark:hover:bg-black/50 hover:scale-102 backdrop-blur-lg border-white/30 dark:bg-white/5 dark:border-white/20 transition-all">
            <SelectValue>
              <div className="flex items-center gap-2">
                {SelectedIcon && <SelectedIcon className="w-6 h-6" />}
                <span className="font-medium">{selectedConfig?.label}</span>
              </div>
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {visiblePlatforms.map(({ id, label, icon: Icon }) => {
              const isDisabled = disabledPlatforms.includes(id);
              return (
                <SelectItem key={id} value={id} disabled={isDisabled} className="cursor-pointer">
                  <div className="flex items-center gap-2">
                    <Icon className="w-6 h-6" />
                    <span>{label}</span>
                  </div>
                </SelectItem>
              );
            })}
          </SelectContent>
        </Select>
      </div>

      {/* Desktop: Pill Buttons */}
      <div className="hidden lg:flex items-center gap-2">
        {visiblePlatforms.map(({ id, label, icon: Icon }) => {
          const isDisabled = disabledPlatforms.includes(id);
          return (
            <button
              key={id}
              data-selected={selectedPlatform === id}
              onClick={() => !isDisabled && onPlatformChange(id as T)}
              disabled={isDisabled}
              className={cn(
                "flex items-center gap-2.5 pt-3 pr-4 pb-3 pl-3.5 h-11 rounded-full text-[0.875rem] font-medium leading-none transition-all duration-200",
                selectedPlatform === id
                  ? "primary-btn text-white shadow-md hover:bg-primary/90 cursor-pointer"
                  : "bg-card text-primary hover:bg-white/55 dark:hover:bg-white/20 cursor-pointer",
                isDisabled && "opacity-50 cursor-not-allowed hover:bg-card",
              )}
            >
              <Icon className="w-5 h-5 platform-icon" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>
    </>
  );
}
