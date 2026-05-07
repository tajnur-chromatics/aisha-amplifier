import Image from "next/image";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import type { BrandCardHeaderProps } from "@/features/brand/types/brand-configuration.types";

export function BrandCardHeader({
  logoPreviewUrl,
  brandName,
  fallbackName,
  category,
  fallbackCategory,
  isCardOpen,
  onToggle,
}: BrandCardHeaderProps) {
  const displayName = brandName || fallbackName;
  const displayCategory = category || fallbackCategory;

  return (
    <button
      type="button"
      data-testid="brand-card-header"
      onClick={onToggle}
      className="w-full p-4 flex items-center justify-between hover:bg-[#EFEFEF] dark:hover:bg-white/10 transition-colors"
    >
      <div className="flex items-center gap-3">
        {logoPreviewUrl ? (
          <div className="w-12 h-12 rounded-xl overflow-hidden border border-gray-200 dark:border-gray-200/10 bg-white">
            <Image
              src={logoPreviewUrl}
              alt="Brand logo"
              width={48}
              height={48}
              className="object-cover w-full h-full"
              unoptimized
            />
          </div>
        ) : (
          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-semibold text-lg">
            {displayName.charAt(0).toUpperCase()}
          </div>
        )}
        <div className="text-left">
          <p className="font-semibold text-foreground">{displayName}</p>
          <p className="text-sm text-muted-foreground">{displayCategory}</p>
        </div>
      </div>
      <ChevronDown
        className={cn(
          "w-5 h-5 text-muted-foreground transition-transform",
          isCardOpen && "rotate-180",
        )}
      />
    </button>
  );
}
