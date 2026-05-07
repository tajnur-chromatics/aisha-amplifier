"use client";

import { CalendarPlus, Clock, Loader2, MoreVertical, Pencil, Send, Trash2, TriangleAlert } from "lucide-react";
import { motion } from "motion/react";
import Image from "next/image";
import { memo, useEffect, useState } from "react";
import brokenImagePlaceholder from "@/assets/images/broken-image.jpeg";
import { HoverVideo } from "@/components/hover-video";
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
import { Skeleton } from "@/components/ui/skeleton";
import type { AishaAIContent } from "@/features/aisha-ai-content/types";
import { AishaContentType } from "@/features/aisha-ai-content/types";
import { cn } from "@/lib/utils";
import { getErrorMessage } from "@/utils/error";

interface UnscheduledContentCardProps {
  content: AishaAIContent;
  index?: number;
  onSchedule?: (content: AishaAIContent) => void;
  onPublishNow?: (content: AishaAIContent) => void;
  onEdit?: (content: AishaAIContent) => void;
  onDelete?: (bentoAIContentId: number) => Promise<void>;
}

const CONTENT_TYPE_LABELS: Record<AishaContentType, string> = {
  [AishaContentType.Text]: "Post",
  [AishaContentType.Image]: "Image",
  [AishaContentType.Video]: "Reel",
};

export const UnscheduledContentCard = memo(function UnscheduledContentCard({
  content,
  index,
  onSchedule,
  onPublishNow,
  onEdit,
  onDelete,
}: UnscheduledContentCardProps) {
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isMediaLoaded, setIsMediaLoaded] = useState(false);
  const [isMediaError, setIsMediaError] = useState(false);

  const caption = content.textContent || "";
  const mediaUrl = content.mediaUrl || null;
  const isVideo = content.contentType === AishaContentType.Video;
  const contentTypeLabel = CONTENT_TYPE_LABELS[content.contentType] || "Post";

  useEffect(() => {
    setIsMediaLoaded(false);
    setIsMediaError(false);
  }, [mediaUrl]);

  const handleDelete = async () => {
    setIsDeleting(true);
    setDeleteError(null);
    try {
      await onDelete?.(content.bentoAIContentId);
      setDeleteDialogOpen(false);
    } catch (error: unknown) {
      setDeleteError(getErrorMessage(error));
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <motion.div
        data-testid="unscheduled-content-card"
        className="rounded-2xl bg-white dark:bg-accent overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.08),0_1px_2px_rgba(0,0,0,0.06)] hover:shadow-[0_4px_12px_rgba(0,0,0,0.1)] transition-shadow duration-200 border border-gray-100 dark:border-transparent"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.25, delay: (index ?? 0) * 0.04 }}
        whileHover={{ scale: 1.015 }}
        layout
      >
        {/* Media Preview */}
        {mediaUrl && (
          <div className="relative bg-muted/50">
            {!isMediaLoaded && !isMediaError && (
              <Skeleton className="absolute inset-0 h-full w-full rounded-none z-10" />
            )}
            {isVideo ? (
              isMediaError ? (
                <Image
                  src={brokenImagePlaceholder}
                  alt="Media unavailable"
                  width={600}
                  height={600}
                  className="w-full max-h-[350px] object-contain"
                />
              ) : (
                <HoverVideo
                  src={`${mediaUrl}#t=0.1`}
                  preload="metadata"
                  blurredBackground
                  videoClassName={cn(
                    "relative w-full max-h-[350px] object-contain transition-opacity",
                    isMediaLoaded ? "opacity-100" : "opacity-0",
                  )}
                  onLoadedData={() => setIsMediaLoaded(true)}
                  onError={() => setIsMediaError(true)}
                />
              )
            ) : (
              <div className="relative overflow-hidden">
                {/* Blurred background */}
                {!isMediaError && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={mediaUrl}
                    alt=""
                    role="presentation"
                    className="absolute inset-0 w-full h-full object-cover blur-2xl scale-110 opacity-60"
                  />
                )}
                <Image
                  src={isMediaError ? brokenImagePlaceholder : mediaUrl}
                  alt={isMediaError ? "Media unavailable" : "Content preview"}
                  width={600}
                  height={600}
                  unoptimized={!isMediaError}
                  className={cn(
                    "relative w-full max-h-[350px] object-contain transition-opacity",
                    isMediaError || isMediaLoaded ? "opacity-100" : "opacity-0",
                  )}
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  onLoad={() => setIsMediaLoaded(true)}
                  onError={() => setIsMediaError(true)}
                />
              </div>
            )}
          </div>
        )}

        {/* Info Section */}
        <div className="flex gap-3 p-4">
          <div className="flex-1 min-w-0 flex flex-col gap-3">
            {/* Caption */}
            <p
              className="text-[14px] font-medium text-[#4e566d] dark:text-muted-foreground leading-[140%] overflow-hidden text-ellipsis"
              style={{
                display: "-webkit-box",
                WebkitLineClamp: mediaUrl ? 2 : 8,
                WebkitBoxOrient: "vertical",
              }}
            >
              {caption || "No caption"}
            </p>

            {/* Badges */}
            <div className="flex items-center gap-2 flex-wrap">
              <Badge
                variant="outline"
                className="px-2.5 py-1.5 text-xs rounded-full h-auto border-none font-semibold inline-flex items-center gap-1.5 bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400"
              >
                <Clock className="h-3.5 w-3.5" />
                Unscheduled
              </Badge>
              <span className="inline-flex bg-[#f3f4f6] dark:bg-muted rounded-full px-3 py-1.5 text-xs font-semibold text-red-500">
                {contentTypeLabel}
              </span>
            </div>
          </div>

          {/* More Menu */}
          <div className="shrink-0 pt-1">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9 rounded-full bg-[#f3f4f6] dark:bg-muted text-muted-foreground hover:text-foreground hover:bg-gray-200 dark:hover:bg-muted/80"
                >
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" collisionPadding={16}>
                <DropdownMenuItem onClick={() => onSchedule?.(content)} data-testid="schedule-action">
                  <CalendarPlus className="h-4 w-4" />
                  Schedule
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onPublishNow?.(content)} data-testid="publish-now-action">
                  <Send className="h-4 w-4" />
                  Publish Now
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onEdit?.(content)} data-testid="edit-action">
                  <Pencil className="h-4 w-4" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setDeleteDialogOpen(true)} data-testid="delete-action">
                  <Trash2 className="h-4 w-4" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </motion.div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={deleteDialogOpen}
        onOpenChange={(open) => {
          if (!isDeleting) {
            if (!open) setDeleteError(null);
            setDeleteDialogOpen(open);
          }
        }}
      >
        <AlertDialogContent data-testid="delete-content-dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete content?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete this content.
            </AlertDialogDescription>
          </AlertDialogHeader>
          {deleteError && (
            <Alert variant="destructive" className="rounded-xl max-h-24 overflow-y-auto [overflow-wrap:anywhere]">
              <TriangleAlert className="h-4 w-4" />
              <AlertDescription>{deleteError}</AlertDescription>
            </Alert>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <Button variant="destructive" onClick={handleDelete} disabled={isDeleting}>
              {isDeleting && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              Delete
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
});
