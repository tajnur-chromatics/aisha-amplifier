"use client";

import { Expand } from "lucide-react";
import { motion } from "motion/react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ImageLightbox } from "@/components/common/image-lightbox";
import { CreateScheduleModal } from "@/features/aisha-scheduler/components/create-schedule-modal";
import { EditPostModal } from "@/features/content-studio/components/edit-post-modal";
import { useSchedulesByContentId } from "../hooks/use-schedules-by-content-id";
import { renderHashtags } from "../utils/render-hashtags";
import { PreviewCardHeader } from "./preview-card-header";
import { PublishDialog } from "./publish-dialog";
import { PublishHistory } from "./publish-history";
import { ScheduleHistory } from "./schedule-history";

interface InstagramPreviewProps {
  imageUrl: string;
  caption: string;
  customImageGeneratorId?: number;
  bentoAIContentId?: number;
  onCaptionSave?: (newCaption: string, newMediaUrl?: string) => void;
  onPublishSuccess?: () => void;
  onRegenerate?: () => void;
  linkedGenerationType?: string | null;
  isMobileHeader?: boolean;
}

export default function InstagramPreview({
  imageUrl,
  caption,
  customImageGeneratorId,
  bentoAIContentId,
  onCaptionSave,
  onPublishSuccess,
  onRegenerate,
  linkedGenerationType,
  isMobileHeader,
}: InstagramPreviewProps) {
  const [showFullCaption, setShowFullCaption] = useState(false);
  const [showPublishDialog, setShowPublishDialog] = useState(false);
  const [showScheduleDialog, setShowScheduleDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [currentCaption, setCurrentCaption] = useState(caption);
  const [currentImageUrl, setCurrentImageUrl] = useState(imageUrl);
  const [isCaptionTruncated, setIsCaptionTruncated] = useState(false);
  const [collapsedHeight, setCollapsedHeight] = useState(0);
  const [isClamped, setIsClamped] = useState(true);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const captionRef = useRef<HTMLParagraphElement>(null);

  // Sync caption and image URL when props change (e.g. new generation from parent)
  useEffect(() => {
    setCurrentCaption(caption);
  }, [caption]);

  useEffect(() => {
    setCurrentImageUrl(imageUrl);
  }, [imageUrl]);

  // Check if caption is actually truncated
  useEffect(() => {
    const checkTruncation = () => {
      const el = captionRef.current;
      // Only measure when paragraph is actually clamped - measuring while unclamped
      // gives scrollHeight ≈ clientHeight (not truncated) which causes instant collapse
      if (el && isClamped) {
        const truncated = el.scrollHeight > el.clientHeight;
        setIsCaptionTruncated(truncated);
        if (truncated) {
          setCollapsedHeight(el.clientHeight);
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

  const handleCaptionSave = (newCaption: string, newMediaUrl?: string) => {
    setCurrentCaption(newCaption);
    if (newMediaUrl) setCurrentImageUrl(newMediaUrl);
    onCaptionSave?.(newCaption, newMediaUrl);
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

      {/* Image */}
      <div className="relative w-full bg-muted rounded-sm overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={currentImageUrl}
          alt=""
          role="presentation"
          className="absolute inset-0 w-full h-full object-cover blur-2xl scale-110 opacity-60"
        />
        <Image
          src={currentImageUrl}
          alt="Instagram preview"
          width={400}
          height={400}
          sizes="(max-width: 448px) 100vw, 400px"
          className="relative w-full h-auto max-h-[400px] object-contain"
        />
        <button
          type="button"
          onClick={() => setIsLightboxOpen(true)}
          className="absolute bottom-2.5 left-2.5 z-10 h-8 w-8 flex items-center justify-center rounded-lg bg-black/40 backdrop-blur-sm border border-white/10 text-white/90 hover:bg-black/60 hover:text-white transition-all duration-200 cursor-pointer group"
          data-testid="image-preview-button"
        >
          <Expand className="h-3.5 w-3.5 transition-transform duration-200 group-hover:scale-110" />
        </button>
      </div>

      {/* Caption */}
      <div className="mt-3">
        <div className="text-sm">
          <motion.div
            animate={{
              height:
                !isCaptionTruncated || collapsedHeight === 0 ? "auto" : showFullCaption ? "auto" : collapsedHeight,
            }}
            transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
            className="overflow-hidden"
            onAnimationComplete={() => {
              // Apply clamp only after collapse animation finishes to avoid the snap-before-animate jerk
              if (!showFullCaption) setIsClamped(true);
            }}
          >
            <p ref={captionRef} className={`whitespace-pre-wrap${isClamped ? " line-clamp-3" : ""}`}>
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
                  // isClamped is restored by onAnimationComplete after collapse finishes
                }
              }}
              className="text-muted-foreground hover:text-foreground mt-1 cursor-pointer"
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
        mediaUrl={currentImageUrl}
        onSaveSuccess={handleCaptionSave}
        linkedGenerationType={linkedGenerationType}
      />

      {/* Publish Dialog */}
      <PublishDialog
        open={showPublishDialog}
        onOpenChange={setShowPublishDialog}
        contentType="image"
        bentoAIContentId={bentoAIContentId}
        onPublishSuccess={onPublishSuccess}
      />

      {/* Schedule Dialog */}
      {customImageGeneratorId && (
        <CreateScheduleModal
          open={showScheduleDialog}
          onOpenChange={setShowScheduleDialog}
          postType="Image"
          caption={currentCaption}
          imageUrl={currentImageUrl}
          customImageGeneratorId={customImageGeneratorId}
          bentoAIContentId={bentoAIContentId}
          onScheduleSuccess={onPublishSuccess}
        />
      )}

      {/* Image Lightbox */}
      <ImageLightbox
        src={currentImageUrl}
        alt="Instagram preview"
        open={isLightboxOpen}
        onOpenChange={setIsLightboxOpen}
      />
    </div>
  );
}
