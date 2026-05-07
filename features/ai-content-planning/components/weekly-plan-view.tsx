"use client";

import { AlertTriangle, Clock, Pencil, Plus, Sparkles, Trash2, Users } from "lucide-react";
import { type SVGProps, useState } from "react";
import FacebookLogo from "@/assets/logos/facebook";
import InstagramLogo from "@/assets/logos/instagram";
import TikTokLogo from "@/assets/logos/tiktok";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { useWeeklyPlan } from "../hooks/use-weekly-plan";
import { useDeleteWeeklyPlanItem } from "../hooks/use-weekly-plan-mutations";
import { type AdvanceContentCreationRequest, AdvanceContentCreationRequestStatus } from "../types";
import { WeeklyPlanDialog } from "./weekly-plan-dialog";

const PLATFORM_ICONS: Record<string, React.ComponentType<SVGProps<SVGSVGElement>>> = {
  facebook: FacebookLogo,
  instagram: InstagramLogo,
  tiktok: TikTokLogo,
};

const STATUS_CONFIG = {
  [AdvanceContentCreationRequestStatus.RequestCreated]: {
    label: "Created",
    className: "bg-muted text-muted-foreground",
  },
  [AdvanceContentCreationRequestStatus.RequestSent]: {
    label: "Processing",
    className: "bg-amber-100 dark:bg-amber-400/10 text-amber-700 dark:text-amber-400",
  },
  [AdvanceContentCreationRequestStatus.ContentReceived]: {
    label: "Ready",
    className: "bg-emerald-100 dark:bg-emerald-400/12 text-emerald-700 dark:text-emerald-400",
  },
  [AdvanceContentCreationRequestStatus.Failed]: {
    label: "Failed",
    className: "bg-red-100 dark:bg-red-500/15 text-red-600 dark:text-red-500",
  },
} as const;

/** Parse postType JSON string like '{"Image":3,"Text":2}' into readable format */
function formatPostTypes(postTypeJson: string): string {
  try {
    const parsed = JSON.parse(postTypeJson) as Record<string, number>;
    return Object.entries(parsed)
      .map(([type, count]) => `${count} ${type}${count > 1 ? "s" : ""}`)
      .join(", ");
  } catch {
    return postTypeJson;
  }
}

function WeeklyPlanSkeleton() {
  return (
    <div className="space-y-4" data-testid="weekly-plan-skeleton">
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i}>
          <Skeleton className="h-4 w-40 mb-3" />
          <div className="rounded-2xl border border-border overflow-hidden">
            {Array.from({ length: 2 }).map((_, j) => (
              <div key={j} className="flex items-start gap-4 p-4 border-b border-border last:border-b-0">
                <Skeleton className="size-9 rounded-xl shrink-0" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-48" />
                  <Skeleton className="h-3 w-32" />
                  <Skeleton className="h-12 w-full" />
                </div>
                <Skeleton className="h-6 w-16 rounded-full" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

interface WeeklyPlanItemProps {
  item: AdvanceContentCreationRequest;
  onEdit: (item: AdvanceContentCreationRequest) => void;
  onDelete: (id: number) => void;
}

function WeeklyPlanItem({ item, onEdit, onDelete }: WeeklyPlanItemProps) {
  const platformKey = item.platform?.toLowerCase() ?? "";
  const PlatformIcon = PLATFORM_ICONS[platformKey];
  const status =
    STATUS_CONFIG[item.advanceContentCreationRequestStatus] ??
    STATUS_CONFIG[AdvanceContentCreationRequestStatus.RequestCreated];
  const postTypesFormatted = formatPostTypes(item.postType);
  const planText = item.todaysPlan;
  const isEditable = item.advanceContentCreationRequestStatus === AdvanceContentCreationRequestStatus.RequestCreated;

  return (
    <div
      className="px-3 py-2.5 border-b border-border last:border-b-0 sm:px-4 sm:py-3"
      data-testid={`weekly-plan-item-${item.advanceContentCreationRequestId}`}
    >
      <div className="flex items-start justify-between gap-2.5 sm:gap-3">
        <div className="flex items-center gap-2">
          <div className="size-8 rounded-lg bg-muted flex items-center justify-center shrink-0 sm:size-9">
            {PlatformIcon ? (
              <PlatformIcon className="size-4 sm:size-5" />
            ) : (
              <Sparkles className="size-4 sm:size-5 text-muted-foreground" />
            )}
          </div>
          <div className="mb-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-semibold text-foreground capitalize shrink-0">{item.pageName}</span>
            </div>
            {item.contentType && <span className="text-xs text-muted-foreground line-clamp-1">{item.contentType}</span>}
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0 self-start">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <span className="inline-flex" tabIndex={!isEditable ? 0 : undefined}>
                  <button
                    type="button"
                    onClick={() => onEdit(item)}
                    disabled={!isEditable}
                    style={!isEditable ? { pointerEvents: "none" } : undefined}
                    className={cn(
                      "p-1.5 rounded-lg text-muted-foreground transition-colors cursor-pointer",
                      isEditable ? "hover:text-foreground hover:bg-muted" : "cursor-not-allowed opacity-40",
                    )}
                    data-testid={`edit-plan-item-${item.advanceContentCreationRequestId}`}
                  >
                    <Pencil className="size-3.5" />
                  </button>
                </span>
              </TooltipTrigger>
              {!isEditable && (
                <TooltipContent side="top" className="max-w-52 text-center text-xs">
                  This plan is already being executed, editing is not available once content creation has begun.
                </TooltipContent>
              )}
            </Tooltip>
          </TooltipProvider>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <span className="inline-flex" tabIndex={!isEditable ? 0 : undefined}>
                  <button
                    type="button"
                    onClick={() => onDelete(item.advanceContentCreationRequestId)}
                    disabled={!isEditable}
                    style={!isEditable ? { pointerEvents: "none" } : undefined}
                    className={cn(
                      "p-1.5 rounded-lg text-muted-foreground transition-colors cursor-pointer",
                      isEditable ? "hover:text-foreground hover:bg-muted" : "cursor-not-allowed opacity-40",
                    )}
                    data-testid={`delete-plan-item-${item.advanceContentCreationRequestId}`}
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </span>
              </TooltipTrigger>
              {!isEditable && (
                <TooltipContent side="top" className="max-w-52 text-center text-xs">
                  This plan cannot be deleted once content creation is underway.
                </TooltipContent>
              )}
            </Tooltip>
          </TooltipProvider>
          <span
            className={cn("text-[11px] font-semibold px-3 py-1.5 rounded-full whitespace-nowrap", status.className)}
          >
            {status.label}
          </span>
        </div>
      </div>
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground my-2">
        <Clock className="size-3" />
        {postTypesFormatted}
      </div>
      {item.targetAudience && (
        <div className="flex items-start gap-1.5 mt-2 text-[11px] text-muted-foreground/70">
          <Users className="size-3 shrink-0 mt-0.5" />
          <span className="leading-relaxed">{item.targetAudience}</span>
        </div>
      )}
      {item.error && (
        <div className="flex items-center gap-1.5 mt-2 text-xs text-red-600 dark:text-red-400">
          <AlertTriangle className="size-3" />
          {item.error}
        </div>
      )}
      {planText && (
        <Accordion type="single" collapsible className="w-full mt-2">
          <AccordionItem
            value="plan-goal"
            className="overflow-hidden rounded-lg border border-border/70 bg-background/40"
          >
            <AccordionTrigger className="group px-3 py-2.5 hover:no-underline [&>svg]:mt-0.5 sm:px-4 sm:py-3">
              <div className="min-w-0 flex-1 text-left">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground/80">
                  Plan Goal
                </p>
                <p className="mt-1.5 line-clamp-3 text-xs sm:text-sm leading-relaxed text-muted-foreground group-data-[state=open]:hidden">
                  {planText}
                </p>
              </div>
            </AccordionTrigger>
            <AccordionContent className="px-3 pb-3 pt-0 sm:px-4 sm:pb-4">
              <p className="text-xs sm:text-sm leading-relaxed text-muted-foreground whitespace-pre-wrap">{planText}</p>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      )}
    </div>
  );
}

interface WeeklyPlanViewProps {
  brandId: number;
}

export function WeeklyPlanView({ brandId }: WeeklyPlanViewProps) {
  const { dayGroups, totalCount, isLoading } = useWeeklyPlan(brandId);
  const deleteMutation = useDeleteWeeklyPlanItem();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<AdvanceContentCreationRequest | undefined>();
  const [deleteItemId, setDeleteItemId] = useState<number | null>(null);
  const [deleteErrorMessage, setDeleteErrorMessage] = useState<string | null>(null);

  const handleEdit = (item: AdvanceContentCreationRequest) => {
    setEditingItem(item);
    setDialogOpen(true);
  };

  const handleCreate = () => {
    setEditingItem(undefined);
    setDialogOpen(true);
  };

  const handleDelete = (id: number) => {
    setDeleteErrorMessage(null);
    setDeleteItemId(id);
  };

  const confirmDelete = () => {
    if (deleteItemId === null) return;
    deleteMutation.mutate(deleteItemId, {
      onSuccess: () => {
        setDeleteErrorMessage(null);
        setDeleteItemId(null);
      },
      onError: () => {
        setDeleteErrorMessage("Failed to delete plan item. Please try again.");
      },
    });
  };

  if (isLoading) return <WeeklyPlanSkeleton />;

  if (dayGroups.length === 0) {
    return (
      <>
        <div className="flex flex-col items-center justify-center py-12 text-center" data-testid="weekly-plan-empty">
          <div className="size-12 rounded-2xl bg-muted flex items-center justify-center mb-4">
            <Sparkles className="size-6 text-muted-foreground" />
          </div>
          <p className="text-sm font-medium text-foreground mb-1">No weekly plan yet</p>
          <p className="text-xs text-muted-foreground max-w-xs mb-4">
            AISHA will generate your weekly content plan when automation is active, or you can add one manually.
          </p>
          <Button variant="outline" size="sm" onClick={handleCreate} data-testid="add-plan-item-empty">
            <Plus className="size-4" />
            Add Plan Item
          </Button>
        </div>
        <WeeklyPlanDialog open={dialogOpen} onOpenChange={setDialogOpen} brandId={brandId} item={editingItem} />
      </>
    );
  }

  return (
    <div data-testid="weekly-plan-view">
      <div className="flex items-center justify-between mb-3 gap-2">
        <div className="font-semibold text-muted-foreground uppercase tracking-widest min-w-0 truncate">
          This Week&apos;s Content Plan
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-muted text-muted-foreground">
            {totalCount} {totalCount === 1 ? "plan" : "plans"}
          </span>
          <Button variant="outline" size="sm" onClick={handleCreate} data-testid="add-plan-item">
            <Plus className="size-4" />
            <span className="hidden sm:inline">Add</span>
          </Button>
        </div>
      </div>

      <div className="space-y-3">
        {dayGroups.map((group) => (
          <div key={group.date} className="rounded-2xl border border-border bg-card overflow-hidden">
            {/* Day header */}
            <div className="px-3 py-2 text-[11px] font-bold uppercase tracking-widest border-b border-border bg-muted/50 text-muted-foreground sm:px-4 sm:py-2.5">
              {group.label}
              <span className="ml-2 font-normal normal-case tracking-normal">
                ({group.items.length} {group.items.length === 1 ? "plan" : "plans"})
              </span>
            </div>

            {/* Items */}
            {group.items.map((item) => (
              <WeeklyPlanItem
                key={item.advanceContentCreationRequestId}
                item={item}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ))}
          </div>
        ))}
      </div>

      <WeeklyPlanDialog open={dialogOpen} onOpenChange={setDialogOpen} brandId={brandId} item={editingItem} />

      <AlertDialog
        open={deleteItemId !== null}
        onOpenChange={(open) => {
          if (!open) {
            deleteMutation.reset();
            setDeleteErrorMessage(null);
            setDeleteItemId(null);
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete plan item?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently remove this plan item from your weekly content plan.
            </AlertDialogDescription>
            {deleteErrorMessage && <p className="text-sm text-destructive">{deleteErrorMessage}</p>}
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteMutation.isPending}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                confirmDelete();
              }}
              disabled={deleteMutation.isPending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteMutation.isPending ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
