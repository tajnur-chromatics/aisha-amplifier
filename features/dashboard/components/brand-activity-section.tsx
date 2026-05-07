"use client";

import { ArrowUpRight, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { clearNewBrandStorage } from "@/context/brand-setup-context";
import { BrandSummaryItem } from "../types";
import { BrandActivityCard } from "./brand-activity-card";

interface BrandActivitySectionProps {
  brands: BrandSummaryItem[];
  onViewAllBrands?: () => void;
  onReviewBrand?: (brand: BrandSummaryItem) => void;
}

function AddBrandCard({ onClick }: { onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      data-testid="add-brand-cta-card"
      className="rounded-xl border-2 border-dashed border-gray-200 dark:border-white/15 bg-white/30 dark:bg-white/5 p-4 flex flex-col items-center justify-center gap-3 text-center cursor-pointer transition-all hover:border-gray-300 dark:hover:border-white/25 hover:bg-white/50 dark:hover:bg-white/10 h-full min-h-[180px]"
    >
      <div className="w-12 h-12 rounded-full bg-gray-100 dark:bg-white/10 flex items-center justify-center">
        <Plus className="w-6 h-6 text-gray-500 dark:text-gray-400" />
      </div>
      <div>
        <p className="font-medium text-foreground">Add a Brand</p>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Grow your presence by adding another brand</p>
      </div>
    </button>
  );
}

export function BrandActivitySection({ brands, onViewAllBrands, onReviewBrand }: BrandActivitySectionProps) {
  const router = useRouter();

  const handleCreateBrand = () => {
    clearNewBrandStorage();
    router.push("/new-brand/brand");
  };

  // 0 brands: CTA card only
  if (brands.length === 0) {
    return (
      <div className="p-5 bg-white/35 dark:bg-white/5 rounded-xl h-full flex flex-col">
        <div className="flex items-center justify-between mb-3">
          <h1 className="font-medium text-[20px]">AI-Driven Brand Activity</h1>
        </div>
        <div className="flex-1">
          <AddBrandCard onClick={handleCreateBrand} />
        </div>
      </div>
    );
  }

  const renderBrandCards = () => {
    // 1 brand: vertical on small, horizontal (featured + CTA) on large
    if (brands.length === 1) {
      return (
        <div className="grid lg:grid-cols-2 gap-3 flex-1">
          <BrandActivityCard brand={brands[0]} variant="featured" onReview={() => onReviewBrand?.(brands[0])} />
          <AddBrandCard onClick={handleCreateBrand} />
        </div>
      );
    }

    // 2 brands:
    //   small - both featured stacked vertically (no CTA)
    //   large - first featured full-width, then compact 2nd brand + CTA side by side
    if (brands.length === 2) {
      return (
        <>
          {/* Small screens: both featured, stacked */}
          <div className="flex flex-col gap-3 lg:hidden">
            {brands.map((brand) => (
              <BrandActivityCard
                key={brand.brandId}
                brand={brand}
                variant="featured"
                onReview={() => onReviewBrand?.(brand)}
              />
            ))}
          </div>

          {/* Large screens: featured top + compact 2nd brand & CTA bottom */}
          <div className="hidden lg:flex lg:flex-col flex-1">
            <BrandActivityCard brand={brands[0]} variant="featured" onReview={() => onReviewBrand?.(brands[0])} />
            <div className="grid grid-cols-2 gap-3 flex-1">
              <BrandActivityCard brand={brands[1]} variant="compact" onReview={() => onReviewBrand?.(brands[1])} />
              <AddBrandCard onClick={handleCreateBrand} />
            </div>
          </div>
        </>
      );
    }

    // 3+ brands: 1 featured + up to 2 compact (no CTA)
    const [featuredBrand, ...otherBrands] = brands;
    const displayBrands = otherBrands.slice(0, 2);

    return (
      <>
        <BrandActivityCard brand={featuredBrand} variant="featured" onReview={() => onReviewBrand?.(featuredBrand)} />
        <div className="grid lg:grid-cols-2 gap-3">
          {displayBrands.map((brand) => (
            <BrandActivityCard
              key={brand.brandId}
              brand={brand}
              variant="compact"
              onReview={() => onReviewBrand?.(brand)}
            />
          ))}
        </div>
      </>
    );
  };

  return (
    <div className="p-5 bg-white/35 dark:bg-white/5 rounded-xl h-full flex flex-col">
      <div className="flex items-center justify-between mb-3">
        <h1 className="font-medium text-[20px]">AI-Driven Brand Activity</h1>
        <Button variant="ghost" className="glossy bg-white/40 dark:bg-black/5" onClick={onViewAllBrands}>
          <ArrowUpRight />
          View all brands
        </Button>
      </div>
      <div className="flex flex-col flex-1">{renderBrandCards()}</div>
    </div>
  );
}
