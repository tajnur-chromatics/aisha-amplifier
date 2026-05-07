"use client";

import { LayoutGrid, List, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { SmartPagination } from "@/components/common/smart-pagination";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useBrandContext } from "@/context/brand-context";
import { useProductWorkbenches } from "@/features/product-workbench/hooks/use-product-workbench";
import { cn } from "@/lib/utils";
import { CreateWorkbenchDialog } from "./create-workbench-dialog";
import { ProductWorkbenchEmpty } from "./product-workbench-empty";
import { ProductWorkbenchGrid } from "./product-workbench-grid";
import { WorkbenchTable } from "./workbench-table";

const PAGE_SIZE = 20;

type Layout = "grid" | "table";

export function ProductWorkbenchContainer() {
  const { brandIdFromUrl } = useBrandContext();
  const brandId = brandIdFromUrl ?? 0;

  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  // Read on mount only — keeps SSR markup deterministic and avoids hydration drift.
  const [layoutOverride, setLayoutOverride] = useState<Layout | null>(null);
  const [page, setPage] = useState(1);

  useEffect(() => {
    const saved = localStorage.getItem("pw-layout");
    if (saved === "grid" || saved === "table") setLayoutOverride(saved);
  }, []);

  const {
    data: workbenches,
    pagination,
    isLoading,
    isError,
  } = useProductWorkbenches({
    BrandId: brandId,
    PageNumber: page,
    PageSize: PAGE_SIZE,
  });

  const layout: Layout = layoutOverride ?? ((pagination?.totalItems ?? 0) > PAGE_SIZE ? "table" : "grid");

  function handleLayoutChange(next: Layout) {
    setLayoutOverride(next);
    setPage(1);
    localStorage.setItem("pw-layout", next);
  }

  if (!brandId) return null;

  if (isLoading) {
    return (
      <div data-testid="product-workbench-container" className="flex flex-col gap-6 h-full">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-72" />
          </div>
          <div className="flex items-center gap-2">
            <Skeleton className="h-9 w-20" />
            <Skeleton className="h-10 w-32" />
          </div>
        </div>

        {layoutOverride === "table" ? (
          <div className="rounded-md border">
            <div className="p-4 space-y-3">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="flex items-center gap-4">
                  <Skeleton className="h-4 w-48" />
                  <Skeleton className="h-4 flex-1" />
                  <Skeleton className="h-4 w-28" />
                  <Skeleton className="h-8 w-16" />
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex flex-col overflow-hidden rounded-xl border bg-card">
                <Skeleton className="aspect-[4/3] w-full rounded-none" />
                <div className="flex flex-col gap-2 p-4 pb-3">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-3 w-2/3" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div data-testid="product-workbench-container" className="flex flex-col gap-6 h-full">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold tracking-tight">Product Workbench</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage your product content workspaces and AI-generated assets
          </p>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0 w-full sm:w-auto">
          <Button onClick={() => setCreateDialogOpen(true)} className="w-full sm:w-auto">
            <Plus className="h-4 w-4" />
            New Workbench
          </Button>
        </div>
      </div>

      {/* Error */}
      {isError && (
        <Alert variant="destructive">
          <AlertDescription>Failed to load workbenches. Please try again later.</AlertDescription>
        </Alert>
      )}

      {/* Content */}
      <div className="rounded-xl bg-muted/40 dark:bg-white/5 p-4">
        <div className="mt-2 mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold tracking-tight sm:text-xl">All Workbenches</h2>
          {/* Layout toggle */}
          <div className="flex items-center rounded-md border bg-background p-0.5 gap-0.5">
            <Button
              variant="ghost"
              size="sm"
              className={cn("h-7 w-7 p-0", layout === "grid" && "bg-muted")}
              onClick={() => handleLayoutChange("grid")}
              aria-label="Grid view"
              aria-pressed={layout === "grid"}
              data-testid="layout-toggle-grid"
            >
              <LayoutGrid className="h-3.5 w-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className={cn("h-7 w-7 p-0", layout === "table" && "bg-muted")}
              onClick={() => handleLayoutChange("table")}
              aria-label="Table view"
              aria-pressed={layout === "table"}
              data-testid="layout-toggle-table"
            >
              <List className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>

        {!isError && workbenches && workbenches.length > 0 ? (
          <>
            {layout === "table" ? (
              <div className="rounded-md border">
                <WorkbenchTable workbenches={workbenches} brandId={brandId} />
              </div>
            ) : (
              <ProductWorkbenchGrid workbenches={workbenches} brandId={brandId} />
            )}

            {pagination && pagination.totalPages > 1 && (
              <SmartPagination currentPage={page} totalPages={pagination.totalPages} onPageChange={setPage} />
            )}
          </>
        ) : (
          !isError && <ProductWorkbenchEmpty onCreateClick={() => setCreateDialogOpen(true)} />
        )}
      </div>

      <CreateWorkbenchDialog open={createDialogOpen} onOpenChange={setCreateDialogOpen} brandId={brandId} />
    </div>
  );
}
