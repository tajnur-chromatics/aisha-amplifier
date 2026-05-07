"use client";

import { ArrowRight, Film, Image, LetterText } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import FacebookLogo from "@/assets/logos/facebook";
import InstagramLogo from "@/assets/logos/instagram";
import TikTokLogo from "@/assets/logos/tiktok";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useBrandContext } from "@/context/brand-context";
import { usePlatformAvailability } from "@/features/content-studio/hooks/use-platform-availability";
import { cn } from "@/lib/utils";

interface CreateContentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const PLATFORMS = [
  {
    id: "facebook",
    name: "Facebook",
    icon: FacebookLogo,
    enabled: true,
  },
  {
    id: "instagram",
    name: "Instagram",
    icon: InstagramLogo,
    enabled: true,
  },
  {
    id: "tiktok",
    name: "TikTok",
    icon: TikTokLogo,
    enabled: true,
  },
] as const;

const CONTENT_TYPES = [
  {
    id: "post",
    name: "Post",
    description: "Text post",
    icon: LetterText,
  },
  {
    id: "image",
    name: "Image",
    description: "Single image",
    icon: Image,
  },
  {
    id: "reel",
    name: "Reel",
    description: "Short-form video content",
    icon: Film,
  },
] as const;

type ContentType = (typeof CONTENT_TYPES)[number]["id"];

// Content types available per platform
const PLATFORM_CONTENT_TYPES: Record<string, ContentType[]> = {
  facebook: ["post", "image", "reel"],
  instagram: ["image", "reel"],
  tiktok: ["reel"],
};

function getAvailableContentTypes(selectedPlatforms: string[]): ContentType[] {
  if (selectedPlatforms.length === 0) return [];
  // Intersection of content types across all selected platforms
  const sets = selectedPlatforms.map((p) => PLATFORM_CONTENT_TYPES[p] || []);
  return sets[0].filter((type) => sets.every((s) => s.includes(type)));
}

export function CreateContentModal({ open, onOpenChange }: CreateContentModalProps) {
  const router = useRouter();
  const { selectedBrand } = useBrandContext();
  const { platformAvailable, isLoading: isLoadingAvailability } = usePlatformAvailability(selectedBrand?.brandId);

  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([]);
  const [selectedContentType, setSelectedContentType] = useState<ContentType | null>(null);

  const availableContentTypes = getAvailableContentTypes(selectedPlatforms);

  // Reset state when modal opens
  useEffect(() => {
    if (open) {
      setSelectedPlatforms([]);
      setSelectedContentType(null);
    }
  }, [open]);

  // Clear content type if it becomes unavailable after platform change
  useEffect(() => {
    if (
      selectedContentType &&
      availableContentTypes.length > 0 &&
      !availableContentTypes.includes(selectedContentType)
    ) {
      setSelectedContentType(null);
    }
  }, [availableContentTypes, selectedContentType]);

  const handlePlatformToggle = (platformId: string) => {
    if (!platformAvailable[platformId]) return;
    setSelectedPlatforms((prev) =>
      prev.includes(platformId) ? prev.filter((p) => p !== platformId) : [...prev, platformId],
    );
  };

  const isValid = selectedBrand && selectedPlatforms.length > 0 && selectedContentType;

  const handleContinue = () => {
    if (!isValid || !selectedContentType) return;

    const params = new URLSearchParams({
      platforms: selectedPlatforms.join(","),
      contentType: selectedContentType,
    });

    onOpenChange(false);
    router.push(`/brands/${selectedBrand.brandId}/content-studio/create?${params.toString()}`);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[520px] p-0 gap-0 rounded-2xl border-none [&>button]:cursor-pointer">
        <DialogHeader className="px-6 pt-6 pb-4 border-b border-[#e5e5ec] dark:border-border">
          <DialogTitle className="text-xl font-semibold">
            Creating content for {selectedBrand ? <span className="text-primary">{selectedBrand.name}</span> : "..."}
          </DialogTitle>
        </DialogHeader>

        <div className="px-6 pt-4 pb-6 space-y-6 overflow-y-auto max-h-[calc(80vh-160px)]">
          {/* Select Platform */}
          <div className="space-y-2">
            <p className="text-sm font-medium">Select Platform</p>
            <div className="grid grid-cols-3 gap-2">
              <TooltipProvider>
                {PLATFORMS.filter((p) => p.enabled).map((platform) => {
                  const isSelected = selectedPlatforms.includes(platform.id);
                  const isAvailable = isLoadingAvailability || platformAvailable[platform.id];
                  return (
                    <Tooltip key={platform.id}>
                      <TooltipTrigger asChild>
                        <button
                          type="button"
                          onClick={() => handlePlatformToggle(platform.id)}
                          disabled={!isAvailable}
                          className={cn(
                            "flex items-center gap-2 p-3 rounded-[10px] transition-colors border border-gray-300 dark:border-gray-800",
                            isAvailable && "cursor-pointer",
                            isSelected && "bg-primary/15 border-primary dark:border-primary",
                            !isAvailable && "opacity-40 cursor-not-allowed",
                          )}
                        >
                          <Checkbox
                            checked={isSelected}
                            onCheckedChange={() => handlePlatformToggle(platform.id)}
                            disabled={!isAvailable}
                            className="pointer-events-none data-[state=checked]:text-white"
                          />
                          <platform.icon className="w-5 h-5" />
                          <span className="text-sm font-medium">{platform.name}</span>
                        </button>
                      </TooltipTrigger>
                      {!isAvailable && (
                        <TooltipContent>
                          <p>No {platform.name} account connected to this brand</p>
                        </TooltipContent>
                      )}
                    </Tooltip>
                  );
                })}
              </TooltipProvider>
            </div>
          </div>

          {/* Select Content Type */}
          <div className="space-y-2">
            <p className="text-sm font-medium">Select Content Type</p>
            <div className="grid grid-cols-2 gap-2">
              {CONTENT_TYPES.map((type) => {
                const isAvailable = availableContentTypes.includes(type.id);
                const isSelected = selectedContentType === type.id;
                const Icon = type.icon;
                return (
                  <button
                    key={type.id}
                    type="button"
                    disabled={!isAvailable}
                    onClick={() => setSelectedContentType(type.id)}
                    className={cn(
                      "flex flex-col gap-1 p-3 rounded-[10px] transition-colors text-left border border-gray-300 dark:border-gray-800",
                      isAvailable && "cursor-pointer",
                      isSelected && "bg-primary/15 border-primary dark:border-primary",
                      !isAvailable && "opacity-40 cursor-not-allowed",
                    )}
                  >
                    <div className="flex items-center gap-2">
                      <Icon className="w-4 h-4 text-primary" />
                      <span className="text-sm font-semibold">{type.name}</span>
                    </div>
                    <span className="text-xs text-muted-foreground">{type.description}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <DialogFooter className="px-5 py-5">
          <div className="flex gap-2 w-full">
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="flex-1 h-[44px] rounded-xl border-[#e5e5ec] dark:border-border bg-white dark:bg-accent text-sm font-semibold text-[#20263a] dark:text-primary cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              disabled={!isValid}
              onClick={handleContinue}
              className="flex-1 h-[44px] rounded-xl bg-gradient-to-r from-[#ff9494] to-[#ef4444] to-[70%] hover:from-[#ff8080] hover:to-[#dc2626] text-white text-sm font-semibold cursor-pointer"
            >
              Continue
              <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
