"use client";

import { useParams } from "next/navigation";
import XLogo from "@/assets/logos/x";
import YoutubeLogo from "@/assets/logos/youtube";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { APIPlatform } from "@/features/engagement-center/types/aisha-comment-types";
import { getPlatformLogo } from "@/features/engagement-center/utils/platform-utils";
import { cn } from "@/lib/utils";
import { PLATFORMS } from "../../utils/constants";

const getPlatformLogoExtended = (platform: string) => {
  if (platform === "X") return XLogo;
  if (platform === "YouTube") return YoutubeLogo;
  return getPlatformLogo(platform);
};

interface PlatformFilterProps {
  selectedPlatform: APIPlatform | null;
  onSelect: (platform: APIPlatform) => void;
  connectedPlatforms?: Set<string>;
}

interface PlatformButtonProps {
  value: APIPlatform;
  disabled?: boolean;
  isConnected: boolean;
  isLoading: boolean;
  isSelected: boolean;
  brandId: string | string[] | undefined;
  onSelect: (platform: APIPlatform) => void;
}

function PlatformButton({
  value,
  disabled,
  isConnected,
  isLoading,
  isSelected,
  brandId,
  onSelect,
}: PlatformButtonProps) {
  const Logo = getPlatformLogoExtended(value);
  const isDisabled = disabled || !isConnected;
  const showPopover = !isLoading && !disabled && !isConnected;

  let ariaLabel = value;
  if (disabled) ariaLabel += " (coming soon)";
  else if (isLoading) ariaLabel += " (loading)";
  else if (!isConnected) ariaLabel += " (not connected)";

  const button = (
    <button
      aria-label={ariaLabel}
      onClick={() => !isDisabled && onSelect(value)}
      disabled={!!disabled}
      className={cn(
        "flex items-center justify-center w-11 h-11 rounded-full border border-gray-200 dark:border-gray-500 transition-all",
        disabled && "opacity-50 cursor-not-allowed",
        !disabled && isConnected && "cursor-pointer hover:scale-105",
        !disabled && !isConnected && !isLoading && "opacity-50 cursor-pointer",
        isSelected && !isDisabled && "border-primary dark:border-primary bg-primary/10 dark:bg-primary/20",
      )}
    >
      <Logo className="w-4 h-4" />
    </button>
  );

  return (
    <div className="relative">
      {showPopover ? (
        <Popover>
          <PopoverTrigger asChild>{button}</PopoverTrigger>
          <PopoverContent className="w-52 p-3 text-xs space-y-2" side="top">
            <p className="text-muted-foreground leading-snug">
              <span className="font-medium text-foreground">{value}</span> is not connected to this brand.
            </p>
            {brandId && (
              <a
                href={`/brands/${brandId}/settings?step=2`}
                className="text-primary font-medium underline underline-offset-2"
              >
                Connect in settings
              </a>
            )}
          </PopoverContent>
        </Popover>
      ) : (
        button
      )}
      {!isLoading && disabled && (
        <span className="absolute -bottom-3.5 left-1/2 -translate-x-1/2 text-[10px] text-muted-foreground whitespace-nowrap">
          Soon
        </span>
      )}
    </div>
  );
}

export function PlatformFilter({ selectedPlatform, onSelect, connectedPlatforms }: PlatformFilterProps) {
  const params = useParams();
  const brandId = params.brandId;

  // undefined means connection data is still loading - render all non-soon buttons as disabled
  const isLoading = connectedPlatforms === undefined;

  return (
    <div className="space-y-2">
      <h3 className="text-sm text-[#677087] dark:text-white font-medium leading-none tracking-[-0.011em]">Platform</h3>
      <div className="flex flex-wrap gap-x-2 gap-y-3 pb-5">
        {PLATFORMS.map(({ value, disabled }) => (
          <PlatformButton
            key={value}
            value={value}
            disabled={disabled}
            isConnected={isLoading ? false : connectedPlatforms.has(value)}
            isLoading={isLoading}
            isSelected={selectedPlatform === value}
            brandId={brandId}
            onSelect={onSelect}
          />
        ))}
      </div>
    </div>
  );
}
