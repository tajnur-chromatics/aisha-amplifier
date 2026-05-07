"use client";

import { format } from "date-fns";
import {
  BookOpen,
  FileText,
  FileUp,
  Globe,
  Loader2,
  MoreHorizontal,
  PackageOpen,
  Search,
  Trash2,
  TriangleAlert,
  Type,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useRouter } from "next/navigation";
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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useBrandContext } from "@/context/brand-context";
import { spring, stagger } from "@/lib/animations";
import { cn } from "@/lib/utils";
import { parseBackendTimestamp } from "@/utils/date";

import { useDeleteKnowledgeItem, useKnowledgeBankItems } from "../hooks/use-knowledge-bank";
import type { KnowledgeBankItem, KnowledgeCategory, KnowledgeItemStatus } from "../types";
import {
  CATEGORY_LABELS,
  KnowledgeSourceType,
  SOURCE_TYPE_LABELS,
  STATUS_LABELS,
  KnowledgeItemStatus as StatusEnum,
} from "../types";
import { KnowledgeStatusBadge } from "./knowledge-status-badge";

interface KnowledgeItemsTableProps {
  brandId: number;
  selectedCategory: KnowledgeCategory | null;
}

const sourceTypeConfig: Record<KnowledgeSourceType, { icon: React.ElementType; color: string; bg: string }> = {
  [KnowledgeSourceType.Url]: {
    icon: Globe,
    color: "text-blue-500 dark:text-blue-400",
    bg: "bg-blue-500/10 dark:bg-blue-500/15",
  },
  [KnowledgeSourceType.Pdf]: {
    icon: FileText,
    color: "text-rose-500 dark:text-rose-400",
    bg: "bg-rose-500/10 dark:bg-rose-500/15",
  },
  [KnowledgeSourceType.Text]: {
    icon: Type,
    color: "text-emerald-500 dark:text-emerald-400",
    bg: "bg-emerald-500/10 dark:bg-emerald-500/15",
  },
  [KnowledgeSourceType.Doc]: {
    icon: FileUp,
    color: "text-violet-500 dark:text-violet-400",
    bg: "bg-violet-500/10 dark:bg-violet-500/15",
  },
};

const PAGE_SIZE = 10;

export function KnowledgeItemsTable({ brandId, selectedCategory }: KnowledgeItemsTableProps) {
  const router = useRouter();
  const { brandIdFromUrl } = useBrandContext();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<KnowledgeItemStatus | null>(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [deletingItem, setDeletingItem] = useState<KnowledgeBankItem | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const { items, pagination, isLoading } = useKnowledgeBankItems({
    brandId,
    category: selectedCategory,
    status: statusFilter,
    searchTerm: searchTerm || undefined,
    pageNumber,
    pageSize: PAGE_SIZE,
  });

  const deleteMutation = useDeleteKnowledgeItem(brandId);

  function handleRowClick(item: KnowledgeBankItem) {
    router.push(`/brands/${brandIdFromUrl}/knowledge-bank/${item.knowledgeBankItemId}`);
  }

  function handleDelete() {
    if (!deletingItem) return;
    setDeleteError(null);
    deleteMutation.mutate(deletingItem.knowledgeBankItemId, {
      onSuccess: () => {
        setDeletingItem(null);
        setDeleteError(null);
      },
      onError: (error) => {
        setDeleteError(error instanceof Error ? error.message : "Failed to delete item. Please try again.");
      },
    });
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden min-w-0">
      {/* Toolbar */}
      <div className="flex items-center justify-end gap-3 px-4 py-3 border-b border-black/5 dark:border-white/10">
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            data-testid="knowledge-search"
            placeholder="Search by title..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setPageNumber(1);
            }}
            className="pl-9"
          />
        </div>
        <Select
          value={statusFilter != null ? String(statusFilter) : "all"}
          onValueChange={(v) => {
            setStatusFilter(v === "all" ? null : (Number(v) as KnowledgeItemStatus));
            setPageNumber(1);
          }}
        >
          <SelectTrigger data-testid="status-filter" className="w-[160px]">
            <SelectValue placeholder="All statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {Object.values(StatusEnum)
              .filter((v) => typeof v === "number")
              .map((status) => (
                <SelectItem key={status} value={String(status)}>
                  {STATUS_LABELS[status as KnowledgeItemStatus]}
                </SelectItem>
              ))}
          </SelectContent>
        </Select>
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col overflow-y-auto p-3">
        {/* Table header - always visible */}
        <div className="flex items-center gap-4 px-4 py-2 text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
          <div className="w-10 shrink-0" />
          <div className="flex-1 min-w-0">Title</div>
          <div className="shrink-0 hidden sm:block w-[120px]">Category</div>
          <div className="shrink-0 w-[90px]">Status</div>
          <div className="hidden lg:block shrink-0 w-[150px] text-right">Created</div>
          <div className="w-7 shrink-0" />
        </div>

        <div className="flex-1 flex flex-col">
          <AnimatePresence mode="wait">
            {/* Loading skeletons */}
            {isLoading && (
              <motion.div
                key="skeleton"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-2"
              >
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-4 rounded-xl p-4 bg-black/[0.02] dark:bg-white/[0.02]">
                    <Skeleton className="h-10 w-10 rounded-lg shrink-0" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-48" />
                      <Skeleton className="h-3 w-32" />
                    </div>
                    <Skeleton className="h-5 w-16 rounded-full" />
                    <Skeleton className="h-5 w-14 rounded-full" />
                  </div>
                ))}
              </motion.div>
            )}

            {/* Empty state */}
            {!isLoading && items.length === 0 && (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex-1 flex items-center justify-center"
              >
                <Empty>
                  <EmptyMedia variant="icon">
                    {searchTerm || statusFilter != null ? <PackageOpen /> : <BookOpen />}
                  </EmptyMedia>
                  <EmptyHeader>
                    <EmptyTitle>
                      {searchTerm || statusFilter != null
                        ? "No items match your filters"
                        : "Your knowledge base is empty"}
                    </EmptyTitle>
                    <EmptyDescription>
                      {searchTerm || statusFilter != null
                        ? "Try adjusting your search or status filter"
                        : "Add URLs, documents, or text to train AI on your brand's voice"}
                    </EmptyDescription>
                  </EmptyHeader>
                </Empty>
              </motion.div>
            )}

            {/* Items list */}
            {!isLoading && items.length > 0 && (
              <motion.div
                key="content"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-2"
              >
                {items.map((item, index) => {
                  const config = sourceTypeConfig[item.sourceType];
                  const SourceIcon = config.icon;
                  return (
                    <motion.div
                      key={item.knowledgeBankItemId}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ ...spring, ...stagger(0.03)(index) }}
                      whileHover={{ y: -1 }}
                      data-testid={`knowledge-row-${item.knowledgeBankItemId}`}
                      onClick={() => handleRowClick(item)}
                      className={cn(
                        "group flex items-center gap-4 rounded-xl px-4 py-3.5 cursor-pointer transition-all duration-150",
                        "bg-black/[0.015] dark:bg-white/[0.02]",
                        "hover:bg-black/[0.04] dark:hover:bg-white/[0.05]",
                        "border border-white/40 dark:border-white/8 hover:border-white/60 dark:hover:border-white/15",
                        "shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:shadow-[0_2px_8px_rgba(0,0,0,0.06)]",
                      )}
                    >
                      {/* Source type icon */}
                      <div className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-lg", config.bg)}>
                        <SourceIcon className={cn("h-4.5 w-4.5", config.color)} />
                      </div>

                      {/* Title + meta row */}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{item.title}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-[11px] text-muted-foreground">
                            {SOURCE_TYPE_LABELS[item.sourceType]}
                          </span>
                          {item.url && (
                            <>
                              <span className="text-muted-foreground/30 text-[10px]">-</span>
                              <span className="text-[11px] text-muted-foreground truncate max-w-[200px]">
                                {item.url.replace(/^https?:\/\/(www\.)?/, "")}
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Category badge */}
                      <div className="shrink-0 hidden sm:flex w-[120px] justify-start">
                        <Badge
                          variant="outline"
                          className="text-[11px] font-normal bg-black/[0.02] dark:bg-white/[0.03]"
                        >
                          {CATEGORY_LABELS[item.category]}
                        </Badge>
                      </div>

                      {/* Status badge */}
                      <div className="shrink-0 w-[90px] flex justify-start">
                        <KnowledgeStatusBadge status={item.status} />
                      </div>

                      {/* Date */}
                      <span className="hidden lg:block text-xs text-muted-foreground shrink-0 w-[150px] text-right">
                        {item.createdAt
                          ? format(parseBackendTimestamp(item.createdAt), "MMM d, yyyy 'at' h:mm a")
                          : "-"}
                      </span>

                      {/* Actions */}
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={(e) => e.stopPropagation()}
                            data-testid={`knowledge-row-menu-${item.knowledgeBankItemId}`}
                          >
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-36">
                          <DropdownMenuItem
                            className="text-destructive focus:text-destructive"
                            onClick={(e) => {
                              e.stopPropagation();
                              setDeletingItem(item);
                            }}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </motion.div>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between px-4 py-3 border-t border-black/5 dark:border-white/10 text-sm">
          <span className="text-muted-foreground">
            Page {pagination.currentPage} of {pagination.totalPages} ({pagination.totalItems} items)
          </span>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={pageNumber <= 1} onClick={() => setPageNumber((p) => p - 1)}>
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={pageNumber >= pagination.totalPages}
              onClick={() => setPageNumber((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      {/* Delete dialog */}
      <AlertDialog
        open={!!deletingItem}
        onOpenChange={(open) => !open && !deleteMutation.isPending && (setDeletingItem(null), setDeleteError(null))}
      >
        <AlertDialogContent data-testid="delete-knowledge-dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Knowledge Item</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete &quot;{deletingItem?.title}&quot;? This action cannot be undone.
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
              data-testid="confirm-delete-knowledge"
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
