"use client";

import { ImagePlus, Loader2, TriangleAlert } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { useBrandContext } from "@/context/brand-context";
import PersonaSection from "@/features/ai-assistant-settings/components/sections/persona-section";
import { KnowledgeBankContainer } from "@/features/knowledge-bank/components/knowledge-bank-container";
import { cn } from "@/lib/utils";

import { useBulkDeleteAssets, useDeleteAsset, useUpdateAsset } from "../hooks/use-brand-assets";
import type { BrandAsset } from "../types";
import { AssetDetailDialog } from "./asset-detail-dialog";
import { AssetsGrid } from "./assets-grid";
import { BulkImportDialog } from "./bulk-import-dialog";
import { CollectedPostsTab } from "./collected-posts-tab";
import { CollectionsSidebar } from "./collections-sidebar";
import { UploadDialog } from "./upload-dialog";

type ProductStudioTab = "assets" | "collected-posts" | "brand-guideline" | "ai-persona";

const VALID_TABS: ProductStudioTab[] = ["assets", "collected-posts", "brand-guideline", "ai-persona"];

const isValidTab = (value: string | null): value is ProductStudioTab =>
  !!value && (VALID_TABS as string[]).includes(value);

export function ProductStudioContainer() {
  const { brandIdFromUrl } = useBrandContext();
  const brandId = brandIdFromUrl ?? 0;

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");
  const initialTab: ProductStudioTab = isValidTab(tabParam) ? tabParam : "assets";
  const [activeTab, setActiveTab] = useState<ProductStudioTab>(initialTab);

  // Keep activeTab in sync with URL (covers deep links, back/forward navigation).
  useEffect(() => {
    if (isValidTab(tabParam) && tabParam !== activeTab) {
      setActiveTab(tabParam);
    }
  }, [tabParam, activeTab]);

  const selectTab = useCallback(
    (id: ProductStudioTab) => {
      setActiveTab(id);
      const params = new URLSearchParams(searchParams.toString());
      params.set("tab", id);
      // Clear per-page collect params when switching away from collected-posts.
      if (id !== "collected-posts") {
        params.delete("pageTokenId");
        params.delete("platform");
      }
      router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    },
    [pathname, router, searchParams],
  );
  const [selectedCollectionId, setSelectedCollectionId] = useState<number | null>(null);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [bulkImportOpen, setBulkImportOpen] = useState(false);
  const [detailAsset, setDetailAsset] = useState<BrandAsset | null>(null);
  const [deletingAsset, setDeletingAsset] = useState<BrandAsset | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [bulkDeletingIds, setBulkDeletingIds] = useState<number[]>([]);
  const [isBulkDeleteDialogOpen, setIsBulkDeleteDialogOpen] = useState(false);
  const [selectionResetKey, setSelectionResetKey] = useState(0);

  const deleteAsset = useDeleteAsset(brandId);
  const bulkDeleteAssets = useBulkDeleteAssets(brandId);
  const updateAsset = useUpdateAsset(brandId);

  function handleToggleRef(assetId: number, value: boolean) {
    updateAsset.mutate({ brandAssetId: assetId, useAsContentRef: value });
  }

  function handleConfirmDelete() {
    if (!deletingAsset) return;
    setDeleteError(null);
    deleteAsset.mutate(deletingAsset.brandAssetId, {
      onSuccess: () => {
        setDeletingAsset(null);
        setDeleteError(null);
      },
      onError: (error) => {
        setDeleteError(error instanceof Error ? error.message : "Failed to delete asset. Please try again.");
      },
    });
  }

  function handleOpenBulkDelete(ids: number[]) {
    if (ids.length === 0) return;
    setBulkDeletingIds(ids);
    setIsBulkDeleteDialogOpen(true);
  }

  function handleCloseBulkDelete() {
    if (bulkDeleteAssets.isPending) return;
    setIsBulkDeleteDialogOpen(false);
  }

  const handleBulkDeleteAnimationEnd = useCallback(() => {
    // Clear data after close animation finishes to prevent content flash
    if (!isBulkDeleteDialogOpen) setBulkDeletingIds([]);
  }, [isBulkDeleteDialogOpen]);

  function handleBulkDeleteConfirm() {
    if (bulkDeletingIds.length === 0) return;
    bulkDeleteAssets.mutate(bulkDeletingIds, {
      onSuccess: () => {
        setIsBulkDeleteDialogOpen(false);
        setSelectionResetKey((k) => k + 1);
      },
    });
  }

  if (!brandId) return null;

  return (
    <div data-testid="product-studio-container" className="flex flex-col gap-3 h-full">
      {/* Page header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Brand DNA</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Your brand's knowledge base for AI-powered content generation
          </p>
        </div>
        {activeTab === "assets" && (
          <div className="flex items-center gap-2">
            <Button variant="outline" data-testid="header-bulk-import-button" onClick={() => setBulkImportOpen(true)}>
              <ImagePlus className="h-4 w-4" />
              Bulk Import
            </Button>
            <Button data-testid="header-upload-button" onClick={() => setUploadOpen(true)}>
              <ImagePlus className="h-4 w-4" />
              Upload Assets
            </Button>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div role="tablist" aria-label="Brand DNA tabs" className="flex gap-1 border-b border-white/15">
        {(
          [
            { id: "assets", label: "Assets" },
            { id: "collected-posts", label: "Collected Posts" },
            { id: "brand-guideline", label: "Knowledge Bank" },
            { id: "ai-persona", label: "AI Persona" },
          ] as const
        ).map(({ id, label }) => (
          <button
            key={id}
            role="tab"
            id={`tab-${id}`}
            aria-selected={activeTab === id}
            aria-controls={`tabpanel-${id}`}
            data-testid={`tab-${id}`}
            onClick={() => selectTab(id)}
            className={cn(
              "px-4 py-2 text-sm font-medium transition-colors relative cursor-pointer",
              activeTab === id ? "text-foreground" : "text-muted-foreground hover:text-foreground/80",
            )}
          >
            {label}
            {activeTab === id && (
              <motion.span
                layoutId="tab-indicator"
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-foreground rounded-full"
                transition={{ type: "spring", stiffness: 500, damping: 35 }}
              />
            )}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          role="tabpanel"
          id={`tabpanel-${activeTab}`}
          aria-labelledby={`tab-${activeTab}`}
          className="flex-1 flex flex-col overflow-hidden"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.18, ease: "easeInOut" }}
        >
          {activeTab === "assets" && (
            <div className="flex-1 flex overflow-hidden rounded-xl bg-white/60 dark:bg-white/10 border border-white/65 dark:border-white/12 shadow-sm">
              <CollectionsSidebar
                brandId={brandId}
                selectedCollectionId={selectedCollectionId}
                onSelectCollection={setSelectedCollectionId}
              />

              <AssetsGrid
                brandId={brandId}
                collectionId={selectedCollectionId}
                onViewAsset={setDetailAsset}
                onDeleteAsset={setDeletingAsset}
                onToggleRef={handleToggleRef}
                onUploadClick={() => setUploadOpen(true)}
                onBulkDelete={handleOpenBulkDelete}
                selectionResetKey={selectionResetKey}
              />
            </div>
          )}

          {activeTab === "collected-posts" && <CollectedPostsTab />}

          {activeTab === "brand-guideline" && <KnowledgeBankContainer embedded />}

          {activeTab === "ai-persona" && <PersonaSection />}
        </motion.div>
      </AnimatePresence>

      {/* Dialogs */}
      <UploadDialog
        open={uploadOpen}
        onOpenChange={setUploadOpen}
        brandId={brandId}
        collectionId={selectedCollectionId}
      />

      <BulkImportDialog
        open={bulkImportOpen}
        onOpenChange={setBulkImportOpen}
        brandId={brandId}
        collectionId={selectedCollectionId}
      />

      <AssetDetailDialog
        open={!!detailAsset}
        onOpenChange={(open) => !open && setDetailAsset(null)}
        asset={detailAsset}
        brandId={brandId}
      />

      <AlertDialog
        open={!!deletingAsset}
        onOpenChange={(open) => !open && !deleteAsset.isPending && (setDeletingAsset(null), setDeleteError(null))}
      >
        <AlertDialogContent data-testid="delete-asset-dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Asset</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this asset? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          {deleteError && (
            <motion.div animate={{ x: [0, -4, 4, -4, 0] }} transition={{ duration: 0.3 }}>
              <Alert variant="destructive" className="rounded-xl max-h-24 overflow-y-auto [overflow-wrap:anywhere]">
                <TriangleAlert className="h-4 w-4" />
                <AlertDescription>{deleteError}</AlertDescription>
              </Alert>
            </motion.div>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteAsset.isPending}>Cancel</AlertDialogCancel>
            <Button
              variant="destructive"
              data-testid="confirm-delete-asset"
              onClick={handleConfirmDelete}
              disabled={deleteAsset.isPending}
            >
              {deleteAsset.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              {deleteAsset.isPending ? "Deleting..." : "Delete"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Bulk delete confirmation */}
      <AlertDialog
        open={isBulkDeleteDialogOpen}
        onOpenChange={(open) => {
          if (!open) handleCloseBulkDelete();
        }}
      >
        <AlertDialogContent data-testid="bulk-delete-assets-dialog" onAnimationEnd={handleBulkDeleteAnimationEnd}>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {bulkDeletingIds.length > 1 ? "Assets" : "Asset"}</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete {bulkDeletingIds.length > 1 ? "these assets" : "this asset"}? This action
              cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={bulkDeleteAssets.isPending}>Cancel</AlertDialogCancel>
            <Button
              variant="destructive"
              data-testid="confirm-bulk-delete-assets"
              onClick={handleBulkDeleteConfirm}
              disabled={bulkDeleteAssets.isPending}
            >
              {bulkDeleteAssets.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              {bulkDeleteAssets.isPending ? "Deleting..." : `Delete ${bulkDeletingIds.length > 1 ? "Assets" : "Asset"}`}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
