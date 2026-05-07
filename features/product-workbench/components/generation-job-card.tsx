"use client";

import { Clock, Edit, ImageIcon, Loader2, Play, RefreshCw, Send, Trash2, Video } from "lucide-react";
import { motion } from "motion/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { HoverVideo } from "@/components/hover-video";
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
import {
  useDeleteProductWorkbenchGenerationJob,
  useProductWorkbenchGenerationJob,
  useStartProductWorkbenchGenerationJob,
} from "@/features/product-workbench/hooks/use-product-workbench-generation-job";
import type {
  ProductWorkbenchGenerationJob,
  ProductWorkbenchGenerationReference,
} from "@/features/product-workbench/types";
import { GenerationJobType, MediaType, WorkbenchGenerationStatusType } from "@/features/product-workbench/types";
import { getCloudinaryVideoThumbnail } from "@/features/product-workbench/utils/cloudinary-thumb";
import { cn } from "@/lib/utils";
import { parseBackendTimestamp } from "@/utils/date";
import { JobDetailSheet } from "./job-detail-sheet";
import { MediaPreviewDialog } from "./media-preview-dialog";

const TERMINAL_STATUSES = [
  WorkbenchGenerationStatusType.Succeeded,
  WorkbenchGenerationStatusType.Failed,
  WorkbenchGenerationStatusType.Cancelled,
  WorkbenchGenerationStatusType.Expired,
];

function RefThumb({ reference }: { reference: ProductWorkbenchGenerationReference }) {
  if (!reference.url) return null;
  if (reference.type !== MediaType.Video) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={reference.url} alt="" className="w-full h-full object-cover" />;
  }
  const thumb = getCloudinaryVideoThumbnail(reference.url);
  if (thumb) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={thumb} alt="" className="w-full h-full object-cover" />;
  }
  return (
    <video src={`${reference.url}#t=0.1`} className="w-full h-full object-cover" muted playsInline preload="metadata" />
  );
}

function RefAvatarStack({
  refs,
  onRefClick,
}: {
  refs: ProductWorkbenchGenerationReference[];
  onRefClick?: (ref: ProductWorkbenchGenerationReference) => void;
}) {
  const MAX = 4;
  const visible = refs.slice(0, MAX);
  const overflow = refs.length - MAX;

  return (
    <div className="space-y-1.5">
      <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">References</p>
      <div className="flex items-center">
        {visible.map((ref, i) => {
          const interactive = !!(onRefClick && ref.url);
          return (
            <div
              key={i}
              className={cn(
                "w-12 h-12 rounded-lg overflow-hidden bg-muted border-2 border-background ring-[1.5px] ring-black/10 dark:ring-white/10 flex-shrink-0 transition-shadow",
                interactive && "cursor-pointer hover:ring-2 hover:ring-primary/50",
              )}
              style={{ marginLeft: i > 0 ? -12 : 0, zIndex: MAX - i }}
              role={interactive ? "button" : undefined}
              tabIndex={interactive ? 0 : undefined}
              aria-label={interactive ? "Preview reference" : undefined}
              onClick={(e) => {
                e.stopPropagation();
                if (ref.url) onRefClick?.(ref);
              }}
              onKeyDown={
                interactive
                  ? (e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        e.stopPropagation();
                        onRefClick?.(ref);
                      }
                    }
                  : undefined
              }
            >
              <RefThumb reference={ref} />
            </div>
          );
        })}
        {overflow > 0 && (
          <div
            className="w-12 h-12 rounded-lg bg-muted border-2 border-background ring-[1.5px] ring-black/10 dark:ring-white/10 flex items-center justify-center flex-shrink-0"
            style={{ marginLeft: -12, zIndex: 0 }}
          >
            <span className="text-xs font-bold text-muted-foreground">+{overflow}</span>
          </div>
        )}
      </div>
    </div>
  );
}

export function GenerationJobCard({
  job,
  brandId,
  workbenchId,
}: {
  job: ProductWorkbenchGenerationJob;
  brandId: number;
  workbenchId: number;
}) {
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [detailSheetOpen, setDetailSheetOpen] = useState(false);
  const [refPreview, setRefPreview] = useState<ProductWorkbenchGenerationReference | null>(null);
  const deleteJob = useDeleteProductWorkbenchGenerationJob();
  const startJob = useStartProductWorkbenchGenerationJob();
  const router = useRouter();

  const isActiveVideoJob = job.type === GenerationJobType.Video && !TERMINAL_STATUSES.includes(job.status);
  const { data: polledJobData } = useProductWorkbenchGenerationJob(
    isActiveVideoJob ? job.productWorkbenchGenerationJobId : undefined,
    isActiveVideoJob,
  );

  const currentStatus = polledJobData?.status ?? job.status;
  const outputUrl = polledJobData?.outputUrl ?? job.outputUrl;
  const errorMessage = polledJobData?.error ?? job.error;

  const isImage = job.type === GenerationJobType.Image;
  const isSucceeded = currentStatus === WorkbenchGenerationStatusType.Succeeded;
  const isFailed = currentStatus === WorkbenchGenerationStatusType.Failed;
  const isDraft = currentStatus === WorkbenchGenerationStatusType.Draft;
  const isRunning = currentStatus === WorkbenchGenerationStatusType.Running;
  const isQueued = currentStatus === WorkbenchGenerationStatusType.Queued;
  const isCancelled =
    currentStatus === WorkbenchGenerationStatusType.Cancelled ||
    currentStatus === WorkbenchGenerationStatusType.Expired;
  const hasOutput = isSucceeded && !!outputUrl;
  const hasRefs = !!(job.references && job.references.length > 0);

  const typeLabel = isImage ? "Image Generation" : "Video Generation";

  const editUrl = `/brands/${brandId}/product-workbench/${workbenchId}/jobs/${job.productWorkbenchGenerationJobId}/edit`;

  const handleCardClick = () => {
    if (isSucceeded) {
      setPreviewOpen(true);
    } else if (isDraft) {
      router.push(editUrl);
    } else {
      setDetailSheetOpen(true);
    }
  };

  const handleDelete = async () => {
    await deleteJob.mutateAsync(job.productWorkbenchGenerationJobId, {
      onSuccess: () => setDeleteDialogOpen(false),
    });
  };

  const handleUseInPost = () => {
    if (!outputUrl) return;
    const contentType = isImage ? "image" : "reel";
    router.push(
      `/brands/${brandId}/content-studio/create?contentType=${contentType}&mediaUrl=${encodeURIComponent(outputUrl)}`,
    );
  };

  const handleStart = () =>
    startJob.mutate({
      id: job.productWorkbenchGenerationJobId,
      type: job.type,
    });

  const formatDisplayDate = () => {
    const source = isSucceeded ? job.completedAt : job.createdAt;
    if (!source) return null;
    return parseBackendTimestamp(source).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  return (
    <>
      <motion.div
        layout
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.18, ease: [0.25, 0.1, 0.25, 1] }}
        data-testid={`job-card-${job.productWorkbenchGenerationJobId}`}
        className="relative rounded-xl border bg-card overflow-hidden transition-shadow duration-200 hover:shadow-md group flex flex-col cursor-pointer"
        role="button"
        tabIndex={0}
        onClick={handleCardClick}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleCardClick();
          }
        }}
      >
        {/* THUMBNAIL - succeeded jobs with output */}
        {hasOutput ? (
          <div
            className="relative overflow-hidden bg-black flex-shrink-0 aspect-[4/3] group/thumb"
            onClick={(e) => {
              e.stopPropagation();
              setPreviewOpen(true);
            }}
          >
            {/* Status corner badge - inside thumbnail */}
            <div className="absolute -top-1.5 left-0 z-30 pointer-events-none">
              <span className="inline-block text-[10px] font-semibold px-2 py-1 rounded-br-lg leading-none select-none bg-success/85 text-white backdrop-blur-sm">
                Completed
              </span>
            </div>
            {/* Blurred background */}
            {isImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={outputUrl}
                alt=""
                className="absolute inset-0 w-full h-full object-cover blur-2xl scale-110 opacity-60 pointer-events-none select-none"
              />
            ) : (
              <video
                src={outputUrl}
                muted
                playsInline
                preload="metadata"
                aria-hidden
                className="absolute inset-0 w-full h-full object-cover blur-2xl scale-110 opacity-60 pointer-events-none"
              />
            )}

            {/* Main media */}
            {isImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={outputUrl}
                alt="Generation output"
                className="absolute inset-0 w-full h-full object-contain z-10 transition-transform duration-300 group-hover/thumb:scale-105"
              />
            ) : (
              <HoverVideo
                src={outputUrl}
                preload="metadata"
                className="absolute inset-0 w-full h-full z-10 flex items-center justify-center"
                videoClassName="w-full h-full object-contain"
              />
            )}
          </div>
        ) : (
          <div
            className={cn(
              "flex-shrink-0 aspect-[4/3] flex flex-col items-center justify-center gap-2",
              isFailed && "bg-destructive/5",
              isDraft && "bg-muted/50",
              (isRunning || isQueued) && "bg-info/5",
              isCancelled && "bg-muted/20",
            )}
          >
            {isImage ? (
              <ImageIcon className="h-8 w-8 text-muted-foreground/40" />
            ) : (
              <Video className="h-8 w-8 text-muted-foreground/40" />
            )}
            {isFailed && (
              <p className="text-[10px] text-destructive/70 font-medium px-2 text-center">Generation failed</p>
            )}
          </div>
        )}

        {/* INFO STRIP */}
        <div className="p-3 flex flex-col gap-2 flex-1">
          {/* Row: icon + [type + duration / date below] + delete */}
          <div className="flex items-start gap-2" onClick={(e) => e.stopPropagation()}>
            <div className="flex-shrink-0 p-1.5 rounded-md bg-muted mt-0.5">
              {isImage ? (
                <ImageIcon className="h-3.5 w-3.5 text-primary" />
              ) : (
                <Video className="h-3.5 w-3.5 text-primary" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-xs font-semibold text-foreground truncate">{typeLabel}</span>
                {job.durationSeconds && (
                  <span className="flex items-center gap-0.5 text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-muted text-muted-foreground flex-shrink-0 tabular-nums">
                    <Clock className="h-2.5 w-2.5" />
                    {job.durationSeconds}s
                  </span>
                )}
                {!hasOutput && (
                  <span
                    className={cn(
                      "text-[10px] font-semibold px-1.5 py-0.5 rounded-full leading-none flex-shrink-0",
                      isSucceeded && "bg-success/15 text-green-700 dark:text-green-400",
                      isFailed && "bg-destructive/15 text-destructive",
                      isDraft && "bg-muted text-muted-foreground",
                      isRunning && "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
                      isQueued && "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300",
                      isCancelled && "bg-muted text-muted-foreground",
                    )}
                  >
                    {isSucceeded
                      ? "Completed"
                      : isRunning
                        ? "Running"
                        : isQueued
                          ? "Queued"
                          : isDraft
                            ? "Draft"
                            : isCancelled
                              ? "Cancelled"
                              : "Failed"}
                  </span>
                )}
              </div>
              <p className="text-[10px] text-muted-foreground tabular-nums mt-0.5">{formatDisplayDate() ?? ""}</p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={(e) => {
                e.stopPropagation();
                setDeleteDialogOpen(true);
              }}
              disabled={deleteJob.isPending}
              className="h-6 w-6 text-muted-foreground hover:text-destructive hover:bg-destructive/10 flex-shrink-0"
              data-testid={`delete-job-${job.productWorkbenchGenerationJobId}`}
            >
              <Trash2 className="h-3 w-3" />
            </Button>
          </div>

          {/* Prompt */}
          {job.textPrompt && (
            <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">{job.textPrompt}</p>
          )}
          <hr />
          {/* Reference assets */}
          {hasRefs ? (
            <div onClick={(e) => e.stopPropagation()}>
              <RefAvatarStack refs={job.references!} onRefClick={(ref) => setRefPreview(ref)} />
            </div>
          ) : (
            <div className="space-y-1.5">
              <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">References</p>
              <p className="text-xs text-muted-foreground/50 italic">✦ Pure imagination, no refs</p>
            </div>
          )}

          {/* Spacer: pushes actions to bottom regardless of refs presence */}
          <div className="flex-1" />

          {/* In Progress indicator */}
          {(isRunning || isQueued) && (
            <div className="flex items-center gap-1.5">
              <Loader2 className="h-3 w-3 animate-spin text-info flex-shrink-0" />
              <span className="text-xs text-muted-foreground">{isRunning ? "Generating..." : "Queued..."}</span>
            </div>
          )}

          {/* Error box for failed jobs */}
          {isFailed && errorMessage && (
            <div className="p-2 rounded-lg bg-destructive/10 border border-destructive/20">
              <p className="text-[10px] text-destructive leading-relaxed line-clamp-3">{errorMessage}</p>
            </div>
          )}

          {/* Draft actions */}
          {isDraft && (
            <div className="flex gap-1.5" onClick={(e) => e.stopPropagation()}>
              <Button
                variant="outline"
                size="sm"
                onClick={() => router.push(editUrl)}
                className="h-7 flex-1 text-xs"
                data-testid={`edit-job-${job.productWorkbenchGenerationJobId}`}
              >
                <Edit className="h-3 w-3 mr-1" />
                Edit
              </Button>
              <Button
                size="sm"
                onClick={handleStart}
                disabled={startJob.isPending}
                className="h-7 flex-1 text-xs"
                data-testid={`start-job-${job.productWorkbenchGenerationJobId}`}
              >
                <Play className="h-3 w-3 mr-1 fill-current" />
                Start
              </Button>
            </div>
          )}

          {/* Failed retry */}
          {isFailed && (
            <Button
              variant="outline"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                handleStart();
              }}
              disabled={startJob.isPending}
              className="h-7 w-full text-xs"
              data-testid={`retry-job-${job.productWorkbenchGenerationJobId}`}
            >
              <RefreshCw className="h-3 w-3 mr-1" />
              Retry
            </Button>
          )}

          {/* Succeeded: View + Use in Post */}
          {hasOutput && (
            <div className="flex gap-1.5" onClick={(e) => e.stopPropagation()}>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPreviewOpen(true)}
                className="h-7 flex-1 text-xs"
                data-testid={`view-job-${job.productWorkbenchGenerationJobId}`}
              >
                <Play className="h-3 w-3 mr-1 fill-current" />
                View
              </Button>
              <Button
                size="sm"
                onClick={handleUseInPost}
                className="h-7 flex-1 text-xs"
                data-testid={`use-in-post-${job.productWorkbenchGenerationJobId}`}
              >
                <Send className="h-3 w-3 mr-1" />
                Use in Post
              </Button>
            </div>
          )}
        </div>
      </motion.div>

      {/* Output preview */}
      <MediaPreviewDialog
        open={previewOpen}
        onOpenChange={setPreviewOpen}
        url={outputUrl}
        type={isImage ? "image" : "video"}
        onUseInPost={outputUrl ? handleUseInPost : undefined}
      />

      {/* Detail sheet for non-draft, non-succeeded jobs */}
      <JobDetailSheet
        job={job}
        open={detailSheetOpen}
        onOpenChange={setDetailSheetOpen}
        brandId={brandId}
        workbenchId={workbenchId}
        onRetry={handleStart}
        onUseInPost={hasOutput ? handleUseInPost : undefined}
      />

      {/* Reference asset preview */}
      <MediaPreviewDialog
        open={!!refPreview}
        onOpenChange={(open) => {
          if (!open) setRefPreview(null);
        }}
        url={refPreview?.url}
        type={refPreview?.type === MediaType.Video ? "video" : "image"}
      />

      <AlertDialog
        open={deleteDialogOpen}
        onOpenChange={(open) => {
          if (!open && !deleteJob.isPending) setDeleteDialogOpen(false);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Generation Job</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this generation job? This action cannot be undone and all generated output
              will be lost.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteJob.isPending}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleteJob.isPending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteJob.isPending ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
