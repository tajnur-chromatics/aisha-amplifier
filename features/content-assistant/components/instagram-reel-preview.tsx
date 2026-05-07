"use client";

import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { VideoPlayer } from "@/components/common/video-player/video-player";
import { CreateScheduleModal } from "@/features/aisha-scheduler/components/create-schedule-modal";
import { AishaContentType } from "@/features/aisha-scheduler/types";
import { useSchedulesByContentId } from "@/features/content-assistant/hooks/use-schedules-by-content-id";
import { renderHashtags } from "@/features/content-assistant/utils/render-hashtags";
import { EditPostModal } from "@/features/content-studio/components/edit-post-modal";
import { cn } from "@/lib/utils";
import { PreviewCardHeader } from "./preview-card-header";
import { PublishDialog } from "./publish-dialog";
import { PublishHistory } from "./publish-history";
import { ScheduleHistory } from "./schedule-history";

interface InstagramReelPreviewProps {
  videoUrl: string;
  thumbnailUrl?: string;
  caption: string;
  customReelGeneratorId?: number;
  bentoAIContentId?: number;
  linkedGenerationType?: string | null;
  isMobileHeader?: boolean;
  onCaptionSave?: (newCaption: string) => void;
  onPublishSuccess?: () => void;
  onRegenerate?: () => void;
}

export default function InstagramReelPreview({
  videoUrl,
  thumbnailUrl,
  caption,
  customReelGeneratorId,
  bentoAIContentId,
  isMobileHeader,
  onCaptionSave,
  linkedGenerationType,
  onPublishSuccess,
  onRegenerate,
}: InstagramReelPreviewProps) {
  const [showFullCaption, setShowFullCaption] = useState(false);
  const [showPublishDialog, setShowPublishDialog] = useState(false);
  const [showScheduleDialog, setShowScheduleDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [currentCaption, setCurrentCaption] = useState(caption);
  const [isCaptionTruncated, setIsCaptionTruncated] = useState(false);
  const [collapsedHeight, setCollapsedHeight] = useState(0);
  const [isClamped, setIsClamped] = useState(true);
  const captionRef = useRef<HTMLParagraphElement>(null);
  const measureRef = useRef<HTMLParagraphElement>(null);

  // Sync caption when prop changes
  useEffect(() => {
    setCurrentCaption(caption);
  }, [caption]);

  // Check if caption is actually truncated by comparing hidden full-height clone vs clamped height
  useEffect(() => {
    const checkTruncation = () => {
      const clampedEl = captionRef.current;
      const fullEl = measureRef.current;
      if (clampedEl && fullEl && isClamped) {
        const truncated = fullEl.scrollHeight > clampedEl.clientHeight;
        setIsCaptionTruncated(truncated);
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
  }, [currentCaption, isClamped]);

  // Fetch schedule/publish status by content ID (viewport-triggered, once only)
  const { ref: viewportRef, publishedSchedules, pendingSchedules } = useSchedulesByContentId(bentoAIContentId);

  const isPublished = publishedSchedules.length > 0;
  const isScheduled = pendingSchedules.length > 0;

  const handleCaptionSave = (newCaption: string) => {
    setCurrentCaption(newCaption);
    onCaptionSave?.(newCaption);
  };

  return (
    <div ref={viewportRef} className="w-full max-w-md p-4 bg-card rounded-lg border border-border overflow-hidden">
      {/* Top Bar */}
      <PreviewCardHeader
        isPublished={isPublished}
        isMobileHeader={isMobileHeader}
        onEditCaption={() => setShowEditDialog(true)}
        onSchedule={() => setShowScheduleDialog(true)}
        onPublish={() => setShowPublishDialog(true)}
        onRegenerate={onRegenerate}
      />

      {/* Video Player */}
      <div className="relative w-full bg-muted rounded-sm overflow-hidden flex justify-center">
        <VideoPlayer
          src={videoUrl}
          poster={thumbnailUrl}
          aspectRatio="9:16"
          autoPlay={false}
          loop={false}
          muted={true}
          className="max-w-[200px] max-h-80"
        />
      </div>

      {/* Caption */}
      <div className="mt-3">
        <div className="text-sm relative">
          {/* Hidden clone for measuring full unclamped height */}
          <p
            ref={measureRef}
            aria-hidden
            className="whitespace-pre-wrap invisible absolute top-0 left-0 right-0 pointer-events-none"
          >
            {currentCaption}
          </p>

          <motion.div
            animate={{
              height:
                !isCaptionTruncated || collapsedHeight === 0 ? "auto" : showFullCaption ? "auto" : collapsedHeight,
            }}
            transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
            className="overflow-hidden"
            onAnimationComplete={() => {
              if (!showFullCaption) setIsClamped(true);
            }}
          >
            <p ref={captionRef} className={cn("whitespace-pre-wrap", isClamped && "line-clamp-3")}>
              {renderHashtags(currentCaption)}
            </p>
          </motion.div>
          {(isCaptionTruncated || showFullCaption) && (
            <button
              onClick={() => {
                if (!showFullCaption) {
                  setIsClamped(false);
                  setShowFullCaption(true);
                } else {
                  setShowFullCaption(false);
                }
              }}
              className="text-muted-foreground hover:text-foreground mt-1 cursor-pointer"
              data-testid="toggle-caption-button"
            >
              {showFullCaption ? "Show less" : "...more"}
            </button>
          )}
        </div>
      </div>

      {/* Schedule History */}
      {isScheduled && (
        <div className="mt-5">
          <ScheduleHistory schedules={pendingSchedules} onScheduleAgain={() => setShowScheduleDialog(true)} />
        </div>
      )}

      {/* Publish History */}
      {isPublished && (
        <div className="mt-5">
          <PublishHistory logs={publishedSchedules} onPublishAgain={() => setShowPublishDialog(true)} />
        </div>
      )}

      {/* Edit Caption Dialog */}
      <EditPostModal
        open={showEditDialog}
        onOpenChange={setShowEditDialog}
        bentoAIContentId={bentoAIContentId}
        caption={currentCaption}
        linkedGenerationType={linkedGenerationType}
        mediaUrl={videoUrl}
        onSaveSuccess={handleCaptionSave}
        contentType={AishaContentType.Video}
      />

      {/* Publish Dialog */}
      <PublishDialog
        open={showPublishDialog}
        onOpenChange={setShowPublishDialog}
        contentType="video"
        bentoAIContentId={bentoAIContentId}
        onPublishSuccess={onPublishSuccess}
      />

      {/* Schedule Dialog */}
      {customReelGeneratorId && (
        <CreateScheduleModal
          open={showScheduleDialog}
          onOpenChange={setShowScheduleDialog}
          postType="Reel"
          caption={currentCaption}
          videoUrl={videoUrl}
          thumbnailUrl={thumbnailUrl}
          customReelGeneratorId={customReelGeneratorId}
          bentoAIContentId={bentoAIContentId}
          onScheduleSuccess={onPublishSuccess}
        />
      )}
    </div>
  );
}
