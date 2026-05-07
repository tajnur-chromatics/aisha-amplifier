"use client";

import { Building2, Check, ChevronDown, LayoutGrid } from "lucide-react";
import Image from "next/image";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useBrands } from "@/features/brand/hooks/use-brands";
import type { Brand } from "@/features/brand/types";
import { cn } from "@/lib/utils";

interface BrandSelectorProps {
  selectedBrandId: number | null;
  onBrandChange: (brandId: number | null) => void;
}

export function BrandSelector({ selectedBrandId, onBrandChange }: BrandSelectorProps) {
  const { data: brands, isLoading } = useBrands({ PageSize: 100 });

  const selectedBrand = brands?.find((b: Brand) => b.brandId === selectedBrandId);

  return (
    <div
      className="relative flex items-center gap-0.5 rounded-lg bg-muted/50 dark:bg-white/5 p-1 border border-border/50"
      data-testid="brand-selector"
    >
      {/* All Brands pill */}
      <button
        type="button"
        onClick={() => onBrandChange(null)}
        className={cn(
          "relative z-10 flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all cursor-pointer whitespace-nowrap",
          selectedBrandId === null
            ? "bg-background dark:bg-white/10 text-foreground shadow-sm"
            : "text-muted-foreground hover:text-foreground/70",
        )}
        data-testid="brand-option-all"
      >
        <LayoutGrid className="h-3.5 w-3.5" />
        All Brands
      </button>

      {/* Brand picker pill - fixed width to prevent layout shift */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            className={cn(
              "relative z-10 flex items-center gap-1.5 w-[130px] px-3 py-1.5 rounded-md text-xs font-medium transition-all cursor-pointer whitespace-nowrap",
              selectedBrandId !== null
                ? "bg-background dark:bg-white/10 text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground/70",
            )}
            data-testid="brand-selector-trigger"
          >
            {selectedBrand ? (
              <>
                {selectedBrand.logoUrl ? (
                  <Image
                    src={selectedBrand.logoUrl}
                    alt={selectedBrand.name}
                    width={14}
                    height={14}
                    className="w-3.5 h-3.5 rounded-full object-cover shrink-0"
                  />
                ) : (
                  <div className="w-3.5 h-3.5 rounded-full bg-primary/20 flex items-center justify-center text-[7px] font-bold text-primary shrink-0">
                    {selectedBrand.name.charAt(0).toUpperCase()}
                  </div>
                )}
                <span className="truncate">{selectedBrand.name}</span>
              </>
            ) : (
              <>
                <Building2 className="h-3.5 w-3.5 shrink-0" />
                <span>Select Brand</span>
              </>
            )}
            <ChevronDown className="h-3 w-3 opacity-50 ml-auto shrink-0" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-[200px] max-h-[320px] overflow-y-auto">
          {isLoading ? (
            <DropdownMenuItem disabled>Loading...</DropdownMenuItem>
          ) : brands && brands.length > 0 ? (
            brands.map((brand: Brand) => (
              <DropdownMenuItem
                key={brand.brandId}
                onClick={() => onBrandChange(brand.brandId)}
                className={cn(
                  "flex items-center gap-2 cursor-pointer",
                  selectedBrandId === brand.brandId && "bg-accent",
                )}
                data-testid={`brand-option-${brand.brandId}`}
              >
                {brand.logoUrl ? (
                  <Image
                    src={brand.logoUrl}
                    alt={brand.name}
                    width={18}
                    height={18}
                    className="w-4.5 h-4.5 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-4.5 h-4.5 rounded-full bg-primary/20 flex items-center justify-center text-[9px] font-semibold text-primary">
                    {brand.name.charAt(0).toUpperCase()}
                  </div>
                )}
                <span className="flex-1 truncate text-sm">{brand.name}</span>
                {selectedBrandId === brand.brandId && <Check className="h-3.5 w-3.5 text-primary shrink-0" />}
              </DropdownMenuItem>
            ))
          ) : (
            <DropdownMenuItem disabled>No brands</DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
