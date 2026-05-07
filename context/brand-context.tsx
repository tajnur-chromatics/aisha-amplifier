"use client";

import { useQuery } from "@tanstack/react-query";
import { usePathname } from "next/navigation";
import React, { createContext, useContext, useMemo } from "react";
import { useAuth } from "@/context/auth/auth-context";
import { useBrands } from "@/features/brand/hooks/use-brands";
import { getBrandById } from "@/features/brand/services/brand.service";
import { Brand } from "@/features/brand/types";
import { extractBrandIdFromPath } from "@/utils/brand-url";

interface BrandContextType {
  selectedBrand: Brand | null;
  brandIdFromUrl: number | null;
  isLoading: boolean;
  isBrandReady: boolean;
}

const BrandContext = createContext<BrandContextType | undefined>(undefined);

export const BrandProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const pathname = usePathname();
  const { isAuthenticated } = useAuth();
  const brandIdFromUrl = extractBrandIdFromPath(pathname);

  // Primary: pluck from the already-cached brands list (reactive, no extra network call)
  // Only fetch when authenticated - this is an auth-required endpoint that would 401 on public pages
  const { data: brands, isSuccess: brandsLoaded } = useBrands({ PageSize: 100 }, { enabled: isAuthenticated });
  const brandFromList = useMemo(
    () => brands?.find((b) => b.brandId === brandIdFromUrl) ?? null,
    [brands, brandIdFromUrl],
  );

  // Fallback: fetch individually on cold loads when the list hasn't loaded yet.
  // Once brandsLoaded is true we trust the list - if the brand isn't there it no longer exists
  // (e.g. just deleted), so we skip the fetch to avoid a 404 error.
  const { data: brandFromFetch, isLoading: isFetchLoading } = useQuery({
    queryKey: ["brand", brandIdFromUrl],
    queryFn: () => getBrandById(brandIdFromUrl!),
    enabled: isAuthenticated && !!brandIdFromUrl && !brandsLoaded && !brandFromList,
    staleTime: 5 * 60 * 1000,
  });

  const selectedBrand = brandFromList ?? brandFromFetch ?? null;
  const isLoading = !!brandIdFromUrl && !selectedBrand && isFetchLoading;
  const isBrandReady = !!selectedBrand?.brandId && selectedBrand.brandId === brandIdFromUrl && !isLoading;

  const contextValue = useMemo(
    () => ({
      selectedBrand,
      brandIdFromUrl,
      isLoading,
      isBrandReady,
    }),
    [selectedBrand, brandIdFromUrl, isLoading, isBrandReady],
  );

  return <BrandContext.Provider value={contextValue}>{children}</BrandContext.Provider>;
};

export const useBrandContext = (): BrandContextType => {
  const context = useContext(BrandContext);
  if (context === undefined) {
    throw new Error("useBrandContext must be used within a BrandProvider");
  }
  return context;
};
