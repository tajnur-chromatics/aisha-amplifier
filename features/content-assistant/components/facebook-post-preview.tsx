"use client";

import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { CreateScheduleModal } from "@/features/aisha-scheduler/components/create-schedule-modal";
import { EditPostModal } from "@/features/content-studio/components/edit-post-modal";
import { cn } from "@/lib/utils";
import { useSchedulesByContentId } from "../hooks/use-schedules-by-content-id";
import { renderHashtags } from "../utils/render-hashtags";
import { PreviewCardHeader } from "./preview-card-header";
import { PublishDialog } from "./publish-dialog";
import { PublishHistory } from "./publish-history";
import { ScheduleHistory } from "./schedule-history";

interface FacebookPostPreviewProps {
  content: string;
  customPostGeneratorId?: number;
  bentoAIContentId?: number;
  isMobileHeader?: boolean;
  onCaptionSave?: (newCaption: string) => void;
  onRegenerate?: () => void;
}

export function FacebookPostPreview({
  content,
  customPostGeneratorId,
  bentoAIContentId,
  isMobileHeader,
  onCaptionSave,
  onRegenerate,
}: FacebookPostPreviewProps) {
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isPublishDialogOpen, setIsPublishDialogOpen] = useState(false);
  const [isScheduleDialogOpen, setIsScheduleDialogOpen] = useState(false);
  const [editedContent, setEditedContent] = useState(content);
  const [showFullContent, setShowFullContent] = useState(false);
  const [isContentTruncated, setIsContentTruncated] = useState(false);
  const [collapsedHeight, setCollapsedHeight] = useState(0);
  const [isClamped, setIsClamped] = useState(true);
  const contentRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);

  // Sync content when prop changes
  useEffect(() => {
    setEditedContent(content);
  }, [content]);

  // Check if content is actually truncated by comparing hidden full-height clone vs clamped height
  useEffect(() => {
    const checkTruncation = () => {
      const clampedEl = contentRef.current;
      const fullEl = measureRef.current;
      if (clampedEl && fullEl && isClamped) {
        const truncated = fullEl.scrollHeight > clampedEl.clientHeight;
        setIsContentTruncated(truncated);
        if (truncated) {
          setCollapsedHeight(clampedEl.clientHeight);
        }
      }
    };

    checkTruncation();
    const timeoutId = setTimeout(checkTruncation, 100);

    window.addEventListener("resize", checkTruncation);
    return () => {
      clearTimeout(timeoutId);
      window.removeEventListener("resize", checkTruncation);
    };
  }, [editedContent, isClamped]);

  // Fetch schedule/publish status by content ID (viewport-triggered, once only)
  const { ref: viewportRef, publishedSchedules, pendingSchedules } = useSchedulesByContentId(bentoAIContentId);

  const isPublished = publishedSchedules.length > 0;
  const isScheduled = pendingSchedules.length > 0;

  const handleSaveEdit = (newContent: string) => {
    setEditedContent(newContent);
    onCaptionSave?.(newContent);
  };

  const handlePublishSuccess = () => {
    console.log("Facebook post published successfully");
  };

  return (
    <div ref={viewportRef}>
      <Card className="w-full max-w-[500px] border border-border bg-card shadow-sm">
        <PreviewCardHeader
          isPublished={isPublished}
          isMobileHeader={isMobileHeader}
          onEditCaption={() => setIsEditDialogOpen(true)}
          onSchedule={() => setIsScheduleDialogOpen(true)}
          onPublish={() => setIsPublishDialogOpen(true)}
          onRegenerate={onRegenerate}
        />

        {/* Card Content - Post Text */}
        <CardContent className="pb-3">
          <div className="text-sm relative">
            {/* Hidden clone for measuring full unclamped height */}
            <div
              ref={measureRef}
              aria-hidden
              className="whitespace-pre-wrap invisible absolute top-0 left-0 right-0 pointer-events-none"
            >
              {editedContent}
            </div>

            <motion.div
              animate={{
                height:
                  !isContentTruncated || collapsedHeight === 0 ? "auto" : showFullContent ? "auto" : collapsedHeight,
              }}
              transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
              className="overflow-hidden"
              onAnimationComplete={() => {
                if (!showFullContent) setIsClamped(true);
              }}
            >
              <div ref={contentRef} className={cn("whitespace-pre-wrap", isClamped && "line-clamp-10")}>
                {renderHashtags(editedContent)}
              </div>
            </motion.div>
            {(isContentTruncated || showFullContent) && (
              <button
                onClick={() => {
                  if (!showFullContent) {
                    setIsClamped(false);
                    setShowFullContent(true);
                  } else {
                    setShowFullContent(false);
                  }
                }}
                className="text-muted-foreground hover:text-foreground mt-1 cursor-pointer text-xs"
                data-testid="toggle-content-button"
              >
                {showFullContent ? "Show less" : "See more"}
              </button>
            )}
          </div>
        </CardContent>

        {/* Schedule History */}
        {isScheduled && (
          <CardContent className="pt-0">
            <ScheduleHistory schedules={pendingSchedules} onScheduleAgain={() => setIsScheduleDialogOpen(true)} />
          </CardContent>
        )}

        {/* Publish History */}
        {isPublished && (
          <CardContent className="pt-0">
            <PublishHistory logs={publishedSchedules} onPublishAgain={() => setIsPublishDialogOpen(true)} />
          </CardContent>
        )}
      </Card>

      {/* Edit Dialog */}
      <EditPostModal
        open={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
        bentoAIContentId={bentoAIContentId}
        caption={editedContent}
        onSaveSuccess={handleSaveEdit}
      />

      {/* Publish Dialog */}
      <PublishDialog
        open={isPublishDialogOpen}
        onOpenChange={setIsPublishDialogOpen}
        contentType="text"
        bentoAIContentId={bentoAIContentId}
        onPublishSuccess={handlePublishSuccess}
      />

      {/* Schedule Dialog */}
      {customPostGeneratorId && (
        <CreateScheduleModal
          open={isScheduleDialogOpen}
          onOpenChange={setIsScheduleDialogOpen}
          postType="Post"
          caption={editedContent}
          customPostGeneratorId={customPostGeneratorId}
          bentoAIContentId={bentoAIContentId}
          onScheduleSuccess={() => {
            console.log("Facebook post scheduled successfully");
          }}
        />
      )}
    </div>
  );
}
