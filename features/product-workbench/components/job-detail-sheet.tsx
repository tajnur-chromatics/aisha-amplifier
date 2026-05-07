"use client";

import { Clock, ImageIcon, Loader2, RefreshCw, Send, Video } from "lucide-react";
import { useState } from "react";
import { HoverVideo } from "@/components/hover-video";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import type {
  ProductWorkbenchGenerationJob,
  ProductWorkbenchGenerationReference,
} from "@/features/product-workbench/types";
import { GenerationJobType, MediaType, WorkbenchGenerationStatusType } from "@/features/product-workbench/types";
import { cn } from "@/lib/utils";
import { parseBackendTimestamp } from "@/utils/date";
import { MediaPreviewDialog } from "./media-preview-dialog";

interface JobDetailSheetProps {
  job: ProductWorkbenchGenerationJob | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  brandId: number;
  workbenchId: number;
  onUseInPost?: () => void;
  onRetry?: () => void;
}

function getCloudinaryVideoThumbnail(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.hostname !== "res.cloudinary.com") return null;
    const parts = parsed.pathname.split("/");
    const uploadIdx = parts.indexOf("upload");
    if (uploadIdx === -1) return null;
    const newParts = [...parts];
    newParts.splice(uploadIdx + 1, 0, "so_0");
    newParts[newParts.length - 1] = newParts[newParts.length - 1].replace(/\.[^.]+$/, ".jpg");
    return `${parsed.protocol}//${parsed.hostname}${newParts.join("/")}`;
  } catch {
    return null;
  }
}

const STATUS_CONFIG: Record<WorkbenchGenerationStatusType, { label: string; className: string }> = {
  [WorkbenchGenerationStatusType.Draft]: {
    label: "Draft",
    className: "bg-muted text-muted-foreground border-0",
  },
  [WorkbenchGenerationStatusType.Queued]: {
    label: "Queued",
    className: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300 border-0",
  },
  [WorkbenchGenerationStatusType.Running]: {
    label: "Processing",
    className: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300 border-0",
  },
  [WorkbenchGenerationStatusType.Succeeded]: {
    label: "Completed",
    className: "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300 border-0",
  },
  [WorkbenchGenerationStatusType.Failed]: {
    label: "Failed",
    className: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300 border-0",
  },
  [WorkbenchGenerationStatusType.Cancelled]: {
    label: "Cancelled",
    className: "bg-muted text-muted-foreground border-0",
  },
  [WorkbenchGenerationStatusType.Expired]: {
    label: "Expired",
    className: "bg-muted text-muted-foreground border-0",
  },
};

function formatSheetDate(dateStr: string | null): string | null {
  if (!dateStr) return null;
  return parseBackendTimestamp(dateStr).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function ReferenceGrid({ references }: { references: ProductWorkbenchGenerationReference[] }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
      {references.map((ref, i) => {
        if (!ref.url) return null;

        if (ref.type === MediaType.Video) {
          const thumbnail = getCloudinaryVideoThumbnail(ref.url);
          if (thumbnail) {
            return (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={i}
                src={thumbnail}
                alt={`Reference ${i + 1}`}
                className="w-full h-24 rounded-lg object-cover bg-muted"
                data-testid={`reference-thumb-${i}`}
              />
            );
          }
          return (
            <div
              key={i}
              className="w-full h-24 rounded-lg overflow-hidden bg-muted"
              data-testid={`reference-thumb-${i}`}
            >
              <HoverVideo
                src={ref.url}
                preload="metadata"
                className="w-full h-full"
                videoClassName="w-full h-full object-cover"
              />
            </div>
          );
        }

        return (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={i}
            src={ref.url}
            alt={`Reference ${i + 1}`}
            className="w-full h-24 rounded-lg object-cover bg-muted"
            data-testid={`reference-thumb-${i}`}
          />
        );
      })}
    </div>
  );
}

export function JobDetailSheet({
  job,
  open,
  onOpenChange,
  brandId: _brandId,
  workbenchId: _workbenchId,
  onUseInPost,
  onRetry,
}: JobDetailSheetProps) {
  const [previewOpen, setPreviewOpen] = useState(false);

  if (!job) {
    return (
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent side="right" className="w-full max-w-md sm:max-w-md" />
      </Sheet>
    );
  }

  const isImage = job.type === GenerationJobType.Image;
  const isSucceeded = job.status === WorkbenchGenerationStatusType.Succeeded;
  const isFailed = job.status === WorkbenchGenerationStatusType.Failed;
  const isRunning = job.status === WorkbenchGenerationStatusType.Running;
  const isQueued = job.status === WorkbenchGenerationStatusType.Queued;
  const hasOutput = isSucceeded && !!job.outputUrl;
  const hasRefs = !!(job.references && job.references.length > 0);

  const statusConfig = STATUS_CONFIG[job.status];
  const displayDate = formatSheetDate(isSucceeded ? job.completedAt : job.createdAt);
  const titleText = isImage ? "Image Generation" : "Video Generation";
  const TitleIcon = isImage ? ImageIcon : Video;
  const mediaType = isImage ? "image" : "video";

  const showActionBar = isFailed || hasOutput;

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent
          side="right"
          className="w-full max-w-md sm:max-w-md flex flex-col p-0 gap-0"
          data-testid="job-detail-sheet"
        >
          <SheetHeader className="px-5 pt-5 pb-4 border-b flex-shrink-0">
            <SheetTitle className="flex items-center gap-2 text-base">
              <TitleIcon className="h-4 w-4 text-primary flex-shrink-0" />
              {titleText}
            </SheetTitle>
          </SheetHeader>

          <ScrollArea className="flex-1 min-h-0">
            <div className="px-5 py-4 flex flex-col gap-4">
              {/* Status section */}
              <div className="flex items-center justify-between gap-3">
                <Badge className={cn("text-sm px-3 py-1", statusConfig.className)}>{statusConfig.label}</Badge>
                {displayDate && (
                  <span className="text-xs text-muted-foreground tabular-nums flex-shrink-0">{displayDate}</span>
                )}
              </div>

              {/* In-progress indicator */}
              {(isRunning || isQueued) && (
                <>
                  <hr className="border-border" />
                  <div className="flex items-center gap-2" data-testid="job-in-progress">
                    <Loader2 className="h-4 w-4 animate-spin text-blue-500 flex-shrink-0" />
                    <span className="text-sm text-muted-foreground">{isRunning ? "Generating..." : "Queued..."}</span>
                  </div>
                </>
              )}

              {/* Prompt section */}
              {job.textPrompt && (
                <>
                  <hr className="border-border" />
                  <div className="flex flex-col gap-1.5" data-testid="job-prompt-section">
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Prompt</p>
                    <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">{job.textPrompt}</p>
                  </div>
                </>
              )}

              {/* References section */}
              {hasRefs && (
                <>
                  <hr className="border-border" />
                  <div className="flex flex-col gap-2" data-testid="job-references-section">
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      References Used
                    </p>
                    <ReferenceGrid references={job.references!} />
                  </div>
                </>
              )}

              {/* Duration */}
              {job.durationSeconds && (
                <>
                  <hr className="border-border" />
                  <div className="flex items-center gap-2" data-testid="job-duration">
                    <Clock className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
                    <span className="text-sm text-muted-foreground">
                      Video · {job.durationSeconds} second{job.durationSeconds !== 1 ? "s" : ""}
                    </span>
                  </div>
                </>
              )}

              {/* Error section */}
              {isFailed && job.error && (
                <>
                  <hr className="border-border" />
                  <div
                    className="rounded-lg bg-destructive/10 border border-destructive/20 p-3"
                    data-testid="job-error-section"
                  >
                    <p className="text-sm text-destructive leading-relaxed">{job.error}</p>
                  </div>
                </>
              )}
            </div>
          </ScrollArea>

          {/* Action bar - outside scroll area */}
          {showActionBar && (
            <div className="flex-shrink-0 flex items-center gap-2 px-5 py-4 border-t" data-testid="job-action-bar">
              {isFailed && onRetry && (
                <Button variant="outline" size="sm" onClick={onRetry} className="flex-1" data-testid="job-retry-button">
                  <RefreshCw className="h-3.5 w-3.5" />
                  Retry
                </Button>
              )}

              {hasOutput && (
                <>
                  {onUseInPost && (
                    <Button size="sm" onClick={onUseInPost} className="flex-1" data-testid="job-use-in-post-button">
                      <Send className="h-3.5 w-3.5" />
                      Use in Post
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPreviewOpen(true)}
                    className={cn(!onUseInPost && "flex-1")}
                    data-testid="job-view-output-button"
                  >
                    <Video className="h-3.5 w-3.5" />
                    View Output
                  </Button>
                </>
              )}
            </div>
          )}
        </SheetContent>
      </Sheet>

      {hasOutput && (
        <MediaPreviewDialog
          open={previewOpen}
          onOpenChange={setPreviewOpen}
          url={job.outputUrl}
          type={mediaType}
          onUseInPost={onUseInPost}
        />
      )}
    </>
  );
}
