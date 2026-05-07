"use client";

import { Clock } from "lucide-react";
import { useEffect, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { getEstimatedTime } from "@/constants/generation-time";
import { CancelGenerationDialog } from "./cancel-generation-dialog";

interface GenerationSkeletonCardProps {
  contentType?: string | null;
  estimatedTime?: string;
  bentoMessageId?: number;
  onCancel?: (bentoMessageId: number) => void;
  isCompleted?: boolean;
}

export function GenerationSkeletonCard({
  contentType,
  estimatedTime,
  bentoMessageId,
  onCancel,
  isCompleted = false,
}: GenerationSkeletonCardProps) {
  const estimated = getEstimatedTime(contentType);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isCancelDialogOpen, setIsCancelDialogOpen] = useState(false);

  useEffect(() => {
    if (isCompleted) return;
    const interval = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [isCompleted]);

  const rawProgress = (elapsedSeconds / estimated.avgSeconds) * 100;
  const progress = isCompleted ? 100 : Math.min(rawProgress, 95);
  const isAlmostThere = !isCompleted && rawProgress >= 95;

  const handleCancelConfirm = () => {
    if (bentoMessageId && onCancel) {
      onCancel(bentoMessageId);
    }
  };

  const displayTime = estimatedTime || estimated.label;
  const normalizedType = contentType?.toLowerCase() ?? "post";

  return (
    <>
      <div
        className="mt-3 w-full max-w-md rounded-lg border border-border bg-card overflow-hidden p-4"
        data-testid="generation-skeleton-card"
      >
        {/* Header skeleton - matches PreviewCardHeader layout */}
        <HeaderSkeleton />

        {/* Content area - varies by type */}
        {normalizedType === "image" && <ImageSkeleton />}
        {(normalizedType === "reel" || normalizedType === "video") && <ReelSkeleton />}
        {normalizedType === "post" && <PostSkeleton />}

        {/* Caption skeleton - for image and reel types */}
        {normalizedType !== "post" && <CaptionSkeleton />}

        {/* Footer with estimated time + progress */}
        <div className="mt-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="w-3.5 h-3.5" />
              <span>{isAlmostThere ? "Almost there..." : `Estimated: ${displayTime}`}</span>
            </div>
            {!isCompleted && bentoMessageId && onCancel && (
              <button
                type="button"
                onClick={() => setIsCancelDialogOpen(true)}
                className="px-3 py-1.5 bg-destructive/10 hover:bg-destructive text-destructive hover:text-destructive-foreground rounded-md transition-colors text-xs font-medium flex items-center gap-1.5 cursor-pointer"
                data-testid="cancel-generation-button"
              >
                <span>Cancel</span>
              </button>
            )}
          </div>

          {/* Progress bar */}
          <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-primary/60 rounded-full transition-all duration-1000 ease-linear"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>

      <CancelGenerationDialog
        isOpen={isCancelDialogOpen}
        onOpenChange={setIsCancelDialogOpen}
        onConfirm={handleCancelConfirm}
      />
    </>
  );
}

/** Matches PreviewCardHeader: avatar + brand name + "Publish Now" button + dots menu */
function HeaderSkeleton() {
  return (
    <div className="flex items-center justify-between mb-3">
      <div className="flex items-center gap-2">
        {/* Brand avatar */}
        <Skeleton className="w-8 h-8 rounded-full" />
        {/* Brand name */}
        <Skeleton className="h-4 w-24" />
      </div>
      <div className="flex items-center gap-2">
        {/* Publish button */}
        <Skeleton className="h-8 w-28 rounded-full" />
        {/* Dots menu */}
        <Skeleton className="h-8 w-8 rounded-full" />
      </div>
    </div>
  );
}

/** Matches InstagramPreview: square image area */
function ImageSkeleton() {
  return <Skeleton className="w-full aspect-square rounded-sm" />;
}

/** Matches InstagramReelPreview: 9:16 video centered, max 200px wide / 320px tall */
function ReelSkeleton() {
  return (
    <div className="w-full bg-muted rounded-sm overflow-hidden flex justify-center">
      <Skeleton className="w-[200px] h-[320px] rounded-sm" />
    </div>
  );
}

/** Matches FacebookPostPreview: text content lines */
function PostSkeleton() {
  return (
    <div className="space-y-2.5 mt-1">
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-5/6" />
      <Skeleton className="h-4 w-3/4" />
      <Skeleton className="h-4 w-1/2" />
    </div>
  );
}

/** Caption lines + "...more" link for image/reel cards */
function CaptionSkeleton() {
  return (
    <div className="mt-3 space-y-2">
      <Skeleton className="h-3.5 w-full" />
      <Skeleton className="h-3.5 w-full" />
      <Skeleton className="h-3.5 w-3/4" />
      <Skeleton className="h-3.5 w-16" />
    </div>
  );
}
