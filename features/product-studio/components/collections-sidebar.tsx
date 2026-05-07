"use client";

import {
  Archive,
  FolderOpen,
  FolderPlus,
  Layers,
  Loader2,
  MoreHorizontal,
  Pencil,
  Trash2,
  TriangleAlert,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { fadeInLeft, spring } from "@/lib/animations";
import { cn } from "@/lib/utils";

import { useAssetCollections, useDeleteCollection, useUpdateCollection } from "../hooks/use-asset-collections";
import type { AssetCollection } from "../types";
import { CollectionDialog } from "./collection-dialog";

interface CollectionsSidebarProps {
  brandId: number;
  selectedCollectionId: number | null;
  onSelectCollection: (id: number | null) => void;
}

export function CollectionsSidebar({ brandId, selectedCollectionId, onSelectCollection }: CollectionsSidebarProps) {
  const { data: collections, isLoading } = useAssetCollections(brandId);
  const deleteMutation = useDeleteCollection(brandId);
  const updateMutation = useUpdateCollection(brandId);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCollection, setEditingCollection] = useState<AssetCollection | null>(null);
  const [deletingCollection, setDeletingCollection] = useState<AssetCollection | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  function handleEdit(collection: AssetCollection) {
    setEditingCollection(collection);
    setDialogOpen(true);
  }

  function handleArchive(collection: AssetCollection) {
    updateMutation.mutate({
      assetCollectionId: collection.assetCollectionId,
      name: collection.name,
      isArchived: !collection.isArchived,
    });
  }

  function handleDelete() {
    if (!deletingCollection) return;
    setDeleteError(null);
    deleteMutation.mutate(deletingCollection.assetCollectionId, {
      onSuccess: () => {
        if (selectedCollectionId === deletingCollection.assetCollectionId) {
          onSelectCollection(null);
        }
        setDeletingCollection(null);
        setDeleteError(null);
      },
      onError: (error) => {
        setDeleteError(error instanceof Error ? error.message : "Failed to delete collection. Please try again.");
      },
    });
  }

  return (
    <div
      data-testid="collections-sidebar"
      className="hidden lg:flex h-full w-[260px] shrink-0 flex-col border-r border-white/10"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
        <h3 className="text-sm font-semibold tracking-tight">Collections</h3>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              data-testid="create-collection-button"
              variant="ghost"
              size="icon"
              className="h-7 w-7 rounded-lg bg-white/10 hover:bg-white/20 dark:bg-white/5 dark:hover:bg-white/10 transition-colors"
              onClick={() => {
                setEditingCollection(null);
                setDialogOpen(true);
              }}
            >
              <FolderPlus className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom">New collection</TooltipContent>
        </Tooltip>
      </div>

      {/* Collection list */}
      <ScrollArea className="flex-1">
        <div className="space-y-0.5 p-2">
          {/* All Assets option */}
          <motion.div {...fadeInLeft} transition={{ ...spring, delay: 0 }}>
            <button
              data-testid="all-assets-button"
              onClick={() => onSelectCollection(null)}
              className={cn(
                "relative flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors cursor-pointer",
                "hover:bg-black/5 dark:hover:bg-white/5",
                selectedCollectionId === null ? "font-medium" : "text-muted-foreground",
              )}
            >
              {selectedCollectionId === null && (
                <motion.div
                  layoutId="collection-highlight"
                  className="absolute inset-0 rounded-lg bg-black/5 dark:bg-white/5"
                  transition={spring}
                />
              )}
              <Layers className="relative h-4 w-4 shrink-0" />
              <span className="relative truncate">All Assets</span>
            </button>
          </motion.div>

          {isLoading &&
            Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex items-center gap-2.5 px-3 py-2">
                <Skeleton className="h-4 w-4 rounded" />
                <Skeleton className="h-4 flex-1 rounded" />
              </div>
            ))}

          {collections.map((collection, i) => (
            <motion.div
              key={collection.assetCollectionId}
              {...fadeInLeft}
              transition={{ ...spring, delay: (i + 1) * 0.03 }}
              className={cn(
                "group relative flex items-center gap-1 rounded-lg px-3 py-2 text-sm transition-colors",
                "hover:bg-black/5 dark:hover:bg-white/5",
                selectedCollectionId === collection.assetCollectionId ? "font-medium" : "text-muted-foreground",
                collection.isArchived && "opacity-50",
              )}
            >
              {selectedCollectionId === collection.assetCollectionId && (
                <motion.div
                  layoutId="collection-highlight"
                  className="absolute inset-0 rounded-lg bg-black/5 dark:bg-white/5"
                  transition={spring}
                />
              )}
              <button
                data-testid={`collection-item-${collection.assetCollectionId}`}
                onClick={() => onSelectCollection(collection.assetCollectionId)}
                className="relative flex min-w-0 flex-1 items-center gap-2.5 cursor-pointer"
              >
                <FolderOpen className="h-4 w-4 shrink-0" />
                <span className="truncate">
                  {collection?.name?.slice(0, 22)}
                  {collection.name.length > 22 ? "..." : ""}
                </span>
                <span className="ml-auto shrink-0 rounded-full bg-black/5 dark:bg-white/10 px-1.5 py-0.5 text-[10px] font-medium tabular-nums">
                  {collection.assetCount}
                </span>
              </button>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="relative h-6 w-6 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
                    data-testid={`collection-menu-${collection.assetCollectionId}`}
                  >
                    <MoreHorizontal className="h-3.5 w-3.5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-40">
                  <DropdownMenuItem onClick={() => handleEdit(collection)}>
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleArchive(collection)}>
                    <Archive className="h-3.5 w-3.5" />
                    {collection.isArchived ? "Unarchive" : "Archive"}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="text-destructive focus:text-destructive"
                    onClick={() => setDeletingCollection(collection)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </motion.div>
          ))}

          {!isLoading && collections.length === 0 && (
            <p className="px-3 py-8 text-center text-xs text-muted-foreground">No collections yet</p>
          )}
        </div>
      </ScrollArea>

      <CollectionDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        brandId={brandId}
        collection={editingCollection}
      />

      <AlertDialog
        open={!!deletingCollection}
        onOpenChange={(open) =>
          !open && !deleteMutation.isPending && (setDeletingCollection(null), setDeleteError(null))
        }
      >
        <AlertDialogContent data-testid="delete-collection-dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Collection</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete &quot;{deletingCollection?.name}
              &quot;? Assets inside will become standalone - they will not be deleted.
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
            <AlertDialogCancel disabled={deleteMutation.isPending}>Cancel</AlertDialogCancel>
            <Button
              variant="destructive"
              data-testid="confirm-delete-collection"
              onClick={handleDelete}
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              {deleteMutation.isPending ? "Deleting..." : "Delete"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
