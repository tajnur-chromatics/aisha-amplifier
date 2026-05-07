"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { clearNewBrandStorage } from "@/context/brand-setup-context";
import { DeleteBrandDialog } from "@/features/brand/components/delete-brand-dialog";
import { useBrands } from "@/features/brand/hooks";
import { Brand } from "@/features/brand/types";
import { BRAND_LIST_TABS } from "@/features/brand/utils/constants/brands.constants";
import { useDashboardBrands } from "@/features/dashboard/hooks/use-dashboard-brands";
import type { BrandSummaryItem } from "@/features/dashboard/types";
import BrandActivityOverview from "./brand-activity-overview";
import BrandsErrorSection from "./brands-error-section";
import BrandsList from "./brands-list";
import BrandsPageSkeleton from "./brands-page-skeleton";
import SearchBrandInput from "./search-brand-input";
import TabsSection from "./tabs-section";

export default function BrandsContainer() {
  const [activeTab, setActiveTab] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [highlightedTab, setHighlightedTab] = useState<number | null>(null);
  const [deleteBrand, setDeleteBrand] = useState<Brand | null>(null);
  const tabsRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  const {
    data: dashboardBrandsData,
    isLoading: isDashboardBrandsLoading,
    error: dashboardBrandsError,
  } = useDashboardBrands();

  const { data: brands, isLoading: isBrandsLoading, error: brandsError } = useBrands({ PageSize: 100 });

  // Clear highlight after animation
  useEffect(() => {
    if (highlightedTab === null) return;
    const timer = setTimeout(() => setHighlightedTab(null), 2000);
    return () => clearTimeout(timer);
  }, [highlightedTab]);

  const brandSummaryById = useMemo(() => {
    if (!dashboardBrandsData?.brandSummaries) return {};
    return dashboardBrandsData.brandSummaries.reduce(
      (acc, brandSummary) => {
        acc[brandSummary.brandId] = brandSummary;
        return acc;
      },
      {} as Record<string, BrandSummaryItem>,
    );
  }, [dashboardBrandsData?.brandSummaries]);

  const filteredBrands = useMemo(() => {
    if (!brands) return [];

    let filteredBrands = brands;

    const q = searchQuery.trim().toLowerCase();
    if (q) {
      filteredBrands = filteredBrands.filter(
        (b) => b.name.toLowerCase().includes(q) || b.categories?.toLowerCase().includes(q),
      );
    }

    const tab = BRAND_LIST_TABS[activeTab];
    if (tab.filter === "running") {
      filteredBrands = filteredBrands.filter((b) => brandSummaryById[b.brandId]?.isRunningSmoothly);
    } else if (tab.filter === "needs_attention") {
      filteredBrands = filteredBrands.filter(
        (b) =>
          brandSummaryById[b.brandId]?.hasPostApprovalPending ||
          brandSummaryById[b.brandId]?.hasCommentMarkedCritical ||
          brandSummaryById[b.brandId]?.hasEngagementDropDetected,
      );
    } else if (tab.filter === "approvals_pending") {
      filteredBrands = filteredBrands.filter((b) => brandSummaryById[b.brandId]?.hasPostApprovalPending);
    } else if (tab.filter === "issue") {
      filteredBrands = filteredBrands.filter(
        (b) =>
          brandSummaryById[b.brandId]?.hasPostGuardrailBlocked ||
          brandSummaryById[b.brandId]?.hasPostPublishFailed ||
          brandSummaryById[b.brandId]?.hasConnectionIssue,
      );
    }

    return filteredBrands;
  }, [brands, activeTab, searchQuery, brandSummaryById]);

  const focusTab = useCallback((tabIndex: number) => {
    setActiveTab(tabIndex);
    setHighlightedTab(tabIndex);
    tabsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  if (isDashboardBrandsLoading || isBrandsLoading) {
    return <BrandsPageSkeleton />;
  }

  if (brandsError || dashboardBrandsError) {
    return <BrandsErrorSection />;
  }

  return (
    <div>
      <BrandActivityOverview
        stats={dashboardBrandsData}
        onCreateBrand={() => {
          clearNewBrandStorage();
          router.push("/new-brand/brand");
        }}
        onActivityButtonClick={focusTab}
      />

      <div ref={tabsRef} className="w-full mt-5 bg-[#F6F6F6] dark:bg-white/10 p-5 rounded-xl scroll-mt-4">
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <TabsSection
            activeTab={activeTab}
            highlightedTab={highlightedTab}
            onTabClick={setActiveTab}
            setHighlightedTab={setHighlightedTab}
          />
          <SearchBrandInput value={searchQuery} onChange={setSearchQuery} />
        </div>

        <BrandsList brands={filteredBrands} brandSummaryById={brandSummaryById} onDelete={setDeleteBrand} />
      </div>

      <DeleteBrandDialog
        brand={deleteBrand}
        open={!!deleteBrand}
        onOpenChange={(open) => {
          if (!open) setDeleteBrand(null);
        }}
      />
    </div>
  );
}
