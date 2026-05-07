"use client";

import BrandCard from "./brand-card";
import type { Brand } from "@/features/brand/types";
import type { BrandSummaryItem } from "@/features/dashboard/types";

interface BrandsListProps {
  brands: Brand[];
  brandSummaryById: Record<string, BrandSummaryItem>;
  onDelete: (brand: Brand | null) => void;
}

export default function BrandsList({
  brands,
  brandSummaryById,
  onDelete,
}: BrandsListProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 2xl:grid-cols-3 gap-5">
      {brands.map((brand) => (
        <BrandCard
          key={brand.brandId}
          brand={brand}
          brandSummary={brandSummaryById[brand.brandId]}
          onDelete={onDelete}
        />
      ))}
      {brands.length === 0 && (
        <div className="col-span-full text-center py-12 text-gray-500">
          No brands found
        </div>
      )}
    </div>
  );
}
