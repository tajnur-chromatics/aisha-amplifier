"use client";

import { ImagePlus, PackageOpen } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { useAssetProcessingPoll } from "../hooks/use-asset-processing-poll";
import { useBrandAssets } from "../hooks/use-brand-assets";
import { type AssetFilters, AssetStatus, type BrandAsset, CreatedBySource } from "../types";
import { AssetCard } from "./asset-card";
import { AssetFiltersToolbar } from "./asset-filters-toolbar";

interface AssetsGridProps {
  brandId: number;
  collectionId: number | null;
  onViewAsset: (asset: BrandAsset) => void;
  onDeleteAsset: (asset: BrandAsset) => void;
  onToggleRef: (assetId: number, value: boolean) => void;
  onUploadClick: () => void;
  /** Triggered with selected asset IDs when bulk delete is confirmed */
  onBulkDelete: (ids: number[]) => void;
  /** Incremented to signal that selection state should be reset */
  selectionResetKey: number;
}

export function AssetsGrid({
  brandId,
  collectionId,
  onViewAsset,
  onDeleteAsset,
  onToggleRef,
  onUploadClick,
  onBulkDelete,
  selectionResetKey,
}: AssetsGridProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<AssetStatus | null>(null);
  const [platformFilter, setPlatformFilter] = useState<CreatedBySource | null>(null);
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const pageSize = 20;

  // Reset selection state when bulk delete completes
  useEffect(() => {
    setSelectedIds(new Set());
  }, [selectionResetKey]);

  const filters: AssetFilters = {
    brandId,
    assetCollectionId: collectionId,
    createdBySource: platformFilter,
    status: statusFilter,
    searchTerm: searchTerm || undefined,
    pageNumber: page,
    pageSize,
  };

  const { assets, pagination, isLoading } = useBrandAssets(filters);

  const processingIds = useMemo(
    () =>
      assets
        .filter((a) => a.status === AssetStatus.Processing || a.status === AssetStatus.Uploaded)
        .map((a) => a.brandAssetId),
    [assets],
  );

  useAssetProcessingPoll(brandId, processingIds);

  function handleToggleSelection(assetId: number) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(assetId)) {
        next.delete(assetId);
      } else {
        next.add(assetId);
      }
      return next;
    });
  }

  // Reset selection when filters change
  const resetSelection = useCallback(() => {
    setSelectedIds(new Set());
  }, []);

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 min-w-0" data-testid="assets-grid">
      {/* Toolbar */}
      <div className="flex items-center justify-end gap-3">
        <AssetFiltersToolbar
          searchTerm={searchTerm}
          onSearchChange={(val) => {
            setSearchTerm(val);
            setPage(1);
            resetSelection();
          }}
          statusFilter={statusFilter}
          onStatusFilterChange={(val) => {
            setStatusFilter(val);
            setPage(1);
            resetSelection();
          }}
          platformFilter={platformFilter}
          onPlatformFilterChange={(val) => {
            setPlatformFilter(val);
            setPage(1);
            resetSelection();
          }}
          selectedCount={selectedIds.size}
          onBulkDelete={() => {
            if (selectedIds.size > 0) {
              onBulkDelete(Array.from(selectedIds));
            }
          }}
          onClearSelection={resetSelection}
        />
      </div>

      {/* Grid */}
      <AnimatePresence mode="wait">
        {isLoading ? (
          <motion.div
            key="skeleton"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4"
          >
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="space-y-2">
                <Skeleton className="aspect-square w-full rounded-xl" />
                <Skeleton className="h-4 w-3/4 rounded" />
                <Skeleton className="h-3 w-1/2 rounded" />
              </div>
            ))}
          </motion.div>
        ) : assets.length === 0 ? (
          <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <Empty className="flex-1">
              <EmptyMedia variant="icon">
                {searchTerm || statusFilter != null || platformFilter != null ? <PackageOpen /> : <ImagePlus />}
              </EmptyMedia>
              <EmptyHeader>
                <EmptyTitle>
                  {searchTerm || statusFilter != null || platformFilter != null
                    ? "No matches found"
                    : "Your brand library is empty"}
                </EmptyTitle>
                <EmptyDescription>
                  {searchTerm || statusFilter != null || platformFilter != null
                    ? "Try broadening your search or removing filters"
                    : "Upload images and videos to build your brand's visual identity"}
                </EmptyDescription>
              </EmptyHeader>
              {!searchTerm && statusFilter == null && platformFilter == null && (
                <Button data-testid="empty-upload-button" onClick={onUploadClick} variant="outline">
                  <ImagePlus className="h-4 w-4" />
                  Upload Assets
                </Button>
              )}
            </Empty>
          </motion.div>
        ) : (
          <motion.div
            key="content"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4"
          >
            {assets.map((asset, i) => (
              <AssetCard
                key={asset.brandAssetId}
                asset={asset}
                index={i}
                onView={onViewAsset}
                onDelete={onDeleteAsset}
                onToggleRef={onToggleRef}
                isSelected={selectedIds.has(asset.brandAssetId)}
                onToggleSelection={handleToggleSelection}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div data-testid="assets-pagination" className="flex items-center justify-center gap-2 pt-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => {
              setPage((p) => p - 1);
              resetSelection();
            }}
          >
            Previous
          </Button>
          <span className="text-sm text-muted-foreground tabular-nums">
            Page {pagination.currentPage} of {pagination.totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= pagination.totalPages}
            onClick={() => {
              setPage((p) => p + 1);
              resetSelection();
            }}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
