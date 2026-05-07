"use client";

import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Hash,
  HelpCircle,
  Loader2,
  Maximize2,
  Minimize2,
  RefreshCw,
  Save,
  Sparkles,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import NewAiIcon from "@/assets/icons/icons-v2/new-ai-icon";
import SparkleCluster from "@/assets/icons/sparkle-cluster";
import brokenImagePlaceholder from "@/assets/images/broken-image.jpeg";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { ShineBorder } from "@/components/ui/shine-border";
import { TextAnimate } from "@/components/ui/text-animate";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useRegenerateImage } from "@/features/aisha-ai-content/hooks";
import { useImproveContent, useUpdateAishaAIContent } from "@/features/aisha-scheduler/hooks";
import { AishaContentType, AishaScheduler, ImproveContentAction } from "@/features/aisha-scheduler/types";
import { buildHashtagHTML } from "@/features/content-assistant/utils/render-hashtags";
import { cn } from "@/lib/utils";
import { cleanupCloudinaryUrls } from "@/services/cloudinary-service";

interface EditPostModalProps {
  post?: AishaScheduler | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Individual props as an alternative to `post` (for chat previews) */
  bentoAIContentId?: number;
  caption?: string;
  mediaUrl?: string;
  contentType?: AishaContentType;
  linkedGenerationType?: string | null;
  onSaveSuccess?: (newCaption: string, newMediaUrl?: string) => void;
}

const AI_ACTIONS = [
  {
    id: "improve",
    title: "Improve Caption",
    description: "Enhance clarity and engagement",
    icon: Sparkles,
  },
  {
    id: "rewrite",
    title: "Rewrite Tone",
    description: "Change writing style",
    icon: RefreshCw,
  },
  {
    id: "shorten",
    title: "Shorten",
    description: "Make it more concise",
    icon: Minimize2,
  },
  {
    id: "expand",
    title: "Expand",
    description: "Add more detail",
    icon: Maximize2,
  },
  {
    id: "hashtags",
    title: "Suggest Hashtags",
    description: "Find relevant hashtags",
    icon: Hash,
  },
] as const;

const TONE_OPTIONS = ["Professional", "Casual", "Friendly", "Witty", "Formal"] as const;

interface ImageVersion {
  url: string;
  version: number;
}

export function EditPostModal({
  post,
  open,
  onOpenChange,
  bentoAIContentId: bentoAIContentIdProp,
  caption: captionProp,
  mediaUrl: mediaUrlProp,
  contentType: contentTypeProp,
  onSaveSuccess,
}: EditPostModalProps) {
  const [editCaption, setEditCaption] = useState("");
  const [imageVersions, setImageVersions] = useState<ImageVersion[]>([]);
  const [activeVersionIndex, setActiveVersionIndex] = useState(0);
  const [activeAiAction, setActiveAiAction] = useState<string | null>(null);
  const [showRegeneratePrompt, setShowRegeneratePrompt] = useState(false);
  const [regeneratePrompt, setRegeneratePrompt] = useState("");
  const [isPreloadingImage, setIsPreloadingImage] = useState(false);
  const [isAnimatingCaption, setIsAnimatingCaption] = useState(false);
  const [captionAiEdited, setCaptionAiEdited] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const captionAnimTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Derived: the URL of the currently active image version
  const editMediaUrl = imageVersions[activeVersionIndex]?.url ?? "";

  // Resolve values from either `post` or individual props
  const resolvedContentId = post?.bentoAIContentId ?? bentoAIContentIdProp;

  // Mutation hooks
  const updateContent = useUpdateAishaAIContent();
  const improveContent = useImproveContent();
  const regenerateImage = useRegenerateImage();

  const resolvedContentType = post?.content?.contentType ?? contentTypeProp;
  const isVideoMedia = resolvedContentType === AishaContentType.Video;
  const showMediaSection = !!editMediaUrl;

  const isSaving = updateContent.isLoading;
  const isRegenerating = regenerateImage.isLoading || isPreloadingImage;
  const isModalBusy = isSaving || isRegenerating;

  const overlayRef = useRef<HTMLDivElement>(null);
  const prevOpenRef = useRef(false);

  const ACTION_TO_ENUM: Record<string, ImproveContentAction> = {
    improve: ImproveContentAction.Improve,
    rewrite: ImproveContentAction.RewriteTone,
    shorten: ImproveContentAction.Shorten,
    expand: ImproveContentAction.Expand,
    hashtags: ImproveContentAction.AddHashtags,
  };

  const handleAiAction = (actionId: string, toneType?: string) => {
    const action = ACTION_TO_ENUM[actionId];
    if (!action) return;

    setActiveAiAction(actionId);
    // Reset glow/animation from any previous AI edit while new one is in progress
    setCaptionAiEdited(false);
    setIsAnimatingCaption(false);
    if (captionAnimTimerRef.current) clearTimeout(captionAnimTimerRef.current);

    improveContent.mutate(
      { textContent: editCaption, toneType: toneType || "", action },
      {
        onSuccess: (data) => {
          setEditCaption(data);
          setActiveAiAction(null);
          // Trigger caption text animation and shine border
          setCaptionAiEdited(true);
          setIsAnimatingCaption(true);
          if (captionAnimTimerRef.current) clearTimeout(captionAnimTimerRef.current);
          captionAnimTimerRef.current = setTimeout(() => setIsAnimatingCaption(false), 1500);
        },
        onError: () => {
          setActiveAiAction(null);
        },
      },
    );
  };

  const handleCloseAttempt = (isOpen: boolean) => {
    if (isOpen) {
      onOpenChange(true);
      return;
    }

    if (isModalBusy) {
      return;
    }

    const initialCaption = post?.content?.textContent ?? captionProp ?? "";
    const initialMediaUrl = post?.content?.mediaUrl ?? mediaUrlProp ?? "";
    const hasChanges = editCaption !== initialCaption || editMediaUrl !== initialMediaUrl;

    if (hasChanges) {
      setShowCancelConfirm(true);
    } else {
      // No diff vs initial, but user may have regenerated then reverted - clean orphans
      const orphanUrls = imageVersions.slice(1).map((v) => v.url);
      if (orphanUrls.length) cleanupCloudinaryUrls(orphanUrls);
      onOpenChange(false);
    }
  };

  const confirmClose = () => {
    // Cleanup all AI-regenerated URLs (skip original at index 0 - still in DB)
    const orphanUrls = imageVersions.slice(1).map((v) => v.url);
    if (orphanUrls.length) cleanupCloudinaryUrls(orphanUrls);
    setShowCancelConfirm(false);
    onOpenChange(false);
  };

  // Initialize state only when the modal first opens (not on prop changes while open)
  useEffect(() => {
    if (open && !prevOpenRef.current) {
      const initialCaption = post?.content?.textContent ?? captionProp ?? "";
      const initialMediaUrl = post?.content?.mediaUrl ?? mediaUrlProp ?? "";
      setEditCaption(initialCaption);
      if (initialMediaUrl) {
        setImageVersions([{ url: initialMediaUrl, version: 1 }]);
      } else {
        setImageVersions([]);
      }
      setActiveVersionIndex(0);
      setShowRegeneratePrompt(false);
      setRegeneratePrompt("");
      setIsAnimatingCaption(false);
      setCaptionAiEdited(false);
      setShowCancelConfirm(false);
      if (captionAnimTimerRef.current) clearTimeout(captionAnimTimerRef.current);
    }
    prevOpenRef.current = open;
  }, [open, post, captionProp, mediaUrlProp]);

  if (!resolvedContentId) return null;

  const handleRegenerateImage = () => {
    if (!regeneratePrompt.trim() || !editMediaUrl) return;

    regenerateImage.mutate(
      { mediaUrl: editMediaUrl, prompt: regeneratePrompt.trim() },
      {
        onSuccess: (data) => {
          if (data.success && data.image_url) {
            // Preload the image so the swap is instant
            setIsPreloadingImage(true);
            const img = new Image();
            img.onload = () => {
              let newVersionIndex = 0;
              setImageVersions((prev) => {
                newVersionIndex = prev.length;
                return [...prev, { url: data.image_url, version: prev.length + 1 }];
              });
              setActiveVersionIndex(newVersionIndex);
              setIsPreloadingImage(false);
              setShowRegeneratePrompt(false);
              setRegeneratePrompt("");
              toast.success("Image regenerated successfully");
            };
            img.onerror = () => {
              // Still update even if preload fails
              let newVersionIndex = 0;
              setImageVersions((prev) => {
                newVersionIndex = prev.length;
                return [...prev, { url: data.image_url, version: prev.length + 1 }];
              });
              setActiveVersionIndex(newVersionIndex);
              setIsPreloadingImage(false);
              setShowRegeneratePrompt(false);
              setRegeneratePrompt("");
              toast.warning("Image regenerated but failed to preload");
            };
            img.src = data.image_url;
          } else {
            toast.error(data.error || "Failed to regenerate image");
          }
        },
      },
    );
  };

  const handleSaveDraft = () => {
    updateContent.mutate(
      {
        bentoAIContentId: resolvedContentId,
        textContent: editCaption,
        mediaUrl: editMediaUrl,
      },
      {
        onSuccess: () => {
          // Cleanup all non-active versions - only the saved URL is kept
          const orphanUrls = imageVersions.map((v) => v.url).filter((url) => url !== editMediaUrl);
          if (orphanUrls.length) cleanupCloudinaryUrls(orphanUrls);
          setCaptionAiEdited(false);
          onSaveSuccess?.(editCaption, editMediaUrl);
          onOpenChange(false);
        },
      },
    );
  };

  return (
    <Dialog open={open} onOpenChange={handleCloseAttempt}>
      <DialogContent className="max-w-[calc(100vw-32px)] md:max-w-[700px] xl:max-w-[900px] h-[90dvh] sm:h-[85dvh] sm:max-h-[700px] p-0 gap-0 bg-[#f9f9f9] dark:bg-popover rounded-2xl overflow-hidden [&>button]:hidden flex flex-col">
        <DialogTitle className="sr-only">Edit Post</DialogTitle>

        {/* Header */}
        <div className="flex items-center justify-between p-3 sm:p-4 border-b border-[#e5e5ec] dark:border-border shrink-0">
          <div className="flex flex-col gap-1">
            <h2 className="text-[16px] sm:text-[20px] font-semibold text-[#20263a] dark:text-foreground leading-[1.2]">
              Edit Post
            </h2>
            <p className="text-[12px] sm:text-[13px] font-medium text-[#677087] dark:text-muted-foreground leading-[1.2]">
              Make changes to your post. Click save when you&apos;re done.
            </p>
          </div>
          <button
            onClick={() => handleCloseAttempt(false)}
            disabled={isModalBusy}
            className="h-5 w-5 sm:h-6 sm:w-6 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            data-testid="edit-post-close-button"
          >
            <X className="h-5 w-5 sm:h-6 sm:w-6" />
          </button>
        </div>

        {/* Content - two columns */}
        <div className="overflow-y-auto flex flex-col md:flex-row gap-3 p-3 sm:p-4 flex-1 min-h-0">
          {/* Left column - Edit fields */}
          <div className="bg-white dark:bg-accent border border-[#e5e5ec] dark:border-border rounded-xl p-3.5 flex-1 min-w-0 md:overflow-y-auto flex flex-col">
            <div className="flex flex-col gap-2 flex-1">
              {/* Image Preview + Regenerate */}
              {showMediaSection && (
                <div className="flex flex-col gap-2 shrink-0">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <label className="text-[14px] font-semibold text-[#252528] dark:text-foreground leading-[1.2]">
                        Media
                      </label>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button
                            type="button"
                            aria-label="Active version info"
                            className="inline-flex items-center justify-center cursor-pointer text-[#6b7280] hover:text-[#4b5563] dark:text-muted-foreground dark:hover:text-foreground transition-colors"
                          >
                            <HelpCircle className="h-3 w-3" />
                          </button>
                        </TooltipTrigger>
                        <TooltipContent
                          side="top"
                          sideOffset={6}
                          arrowClassName="bg-white dark:bg-accent fill-white dark:fill-accent"
                          className="max-w-[220px] rounded-xl border border-[#e5e5ec] dark:border-border bg-white dark:bg-accent p-3 shadow-lg"
                        >
                          <p className="text-[12px] font-medium leading-[1.5] text-[#363d53] dark:text-foreground">
                            The image currently shown in the preview is the active version. It is used as the reference
                            for regeneration and will be saved to your post.
                          </p>
                        </TooltipContent>
                      </Tooltip>
                    </div>
                    {imageVersions.length > 1 && (
                      <span
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-500/15 px-2 py-0.5 rounded-full leading-[1.2]"
                        data-testid="image-version-badge"
                      >
                        Active Version: v{activeVersionIndex + 1}/{imageVersions.length}
                      </span>
                    )}
                  </div>
                  <div className="relative rounded-xl overflow-hidden border border-[#e5e5ec] dark:border-border h-56 sm:h-68 bg-[#f4f5f6] dark:bg-muted">
                    {/* Blurred background layer */}
                    {editMediaUrl &&
                      /^https?:\/\//i.test(editMediaUrl) &&
                      (isVideoMedia ? (
                        <video
                          src={editMediaUrl}
                          muted
                          playsInline
                          preload="auto"
                          aria-hidden="true"
                          className="absolute inset-0 w-full h-full object-cover blur-2xl scale-110 opacity-60 pointer-events-none"
                        />
                      ) : (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={editMediaUrl}
                          alt=""
                          role="presentation"
                          className="absolute inset-0 w-full h-full object-cover blur-2xl scale-110 opacity-60"
                        />
                      ))}
                    <AnimatePresence mode="wait">
                      {isVideoMedia ? (
                        <motion.div
                          key={editMediaUrl}
                          className="relative w-full h-full"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.3 }}
                          data-testid="edit-post-video-preview"
                        >
                          <video
                            src={editMediaUrl}
                            controls
                            playsInline
                            preload="auto"
                            className="show-controls relative z-10 w-full h-full object-contain"
                          />
                        </motion.div>
                      ) : (
                        <motion.img
                          key={editMediaUrl}
                          src={/^https?:\/\//i.test(editMediaUrl) ? editMediaUrl : brokenImagePlaceholder.src}
                          alt="Post media"
                          className="relative w-full h-full object-contain"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.3 }}
                          onError={(e) => {
                            e.currentTarget.src = brokenImagePlaceholder.src;
                          }}
                          data-testid="edit-post-image-preview"
                        />
                      )}
                    </AnimatePresence>
                    {/* Version navigation arrows */}
                    {imageVersions.length > 1 && !isRegenerating && (
                      <>
                        <button
                          type="button"
                          aria-label="Previous version"
                          onClick={() => setActiveVersionIndex((prev) => Math.max(0, prev - 1))}
                          disabled={activeVersionIndex === 0}
                          className="absolute left-2 top-1/2 -translate-y-1/2 z-20 h-8 w-8 flex items-center justify-center rounded-full bg-white/90 dark:bg-accent/90 border border-[#e5e5ec] dark:border-border text-[#20263a] dark:text-foreground hover:bg-white dark:hover:bg-accent transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer backdrop-blur-sm"
                          data-testid="image-version-prev"
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          aria-label="Next version"
                          onClick={() => setActiveVersionIndex((prev) => Math.min(imageVersions.length - 1, prev + 1))}
                          disabled={activeVersionIndex === imageVersions.length - 1}
                          className="absolute right-2 top-1/2 -translate-y-1/2 z-20 h-8 w-8 flex items-center justify-center rounded-full bg-white/90 dark:bg-accent/90 border border-[#e5e5ec] dark:border-border text-[#20263a] dark:text-foreground hover:bg-white dark:hover:bg-accent transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer backdrop-blur-sm"
                          data-testid="image-version-next"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      </>
                    )}
                    {isRegenerating && (
                      <motion.div
                        className="absolute inset-0 rounded-xl bg-black/50 backdrop-blur-md flex flex-col items-center justify-center z-20 gap-6"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        data-testid="regenerate-loading-overlay"
                      >
                        {/* Skeleton pulse ring behind icon */}
                        <div className="relative flex items-center justify-center">
                          <motion.div
                            className="absolute h-20 w-20 rounded-full bg-white/10"
                            animate={{
                              scale: [1, 1.4, 1],
                              opacity: [0.3, 0, 0.3],
                            }}
                            transition={{
                              duration: 2.5,
                              repeat: Infinity,
                              ease: "easeInOut",
                            }}
                          />
                          <motion.div
                            className="absolute h-14 w-14 rounded-full bg-white/15"
                            animate={{
                              scale: [1, 1.2, 1],
                              opacity: [0.4, 0.1, 0.4],
                            }}
                            transition={{
                              duration: 2,
                              repeat: Infinity,
                              ease: "easeInOut",
                            }}
                          />
                          <motion.div
                            animate={{
                              scale: [1, 1.1, 1],
                              opacity: [0.8, 1, 0.8],
                            }}
                            transition={{
                              duration: 2,
                              repeat: Infinity,
                              ease: "easeInOut",
                            }}
                          >
                            <SparkleCluster className="h-10 w-10 text-white drop-shadow-[0_0_14px_rgba(255,255,255,0.7)]" />
                          </motion.div>
                        </div>
                        <motion.span
                          className="text-[13px] font-semibold text-white/90"
                          animate={{ opacity: [0.5, 1, 0.5] }}
                          transition={{
                            duration: 2,
                            repeat: Infinity,
                            ease: "easeInOut",
                          }}
                        >
                          Regenerating your image...
                        </motion.span>
                      </motion.div>
                    )}
                    {!isVideoMedia && !showRegeneratePrompt && !isRegenerating && (
                      <button
                        onClick={() => setShowRegeneratePrompt(true)}
                        className="absolute bottom-2 right-2 z-20 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/90 dark:bg-accent/90 border border-[#e5e5ec] dark:border-border text-[12px] font-semibold text-[#20263a] dark:text-foreground hover:bg-white dark:hover:bg-accent transition-colors cursor-pointer backdrop-blur-sm"
                        data-testid="regenerate-image-button"
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                        Regenerate
                      </button>
                    )}
                  </div>
                  {showRegeneratePrompt && (
                    <div className="flex gap-2" data-testid="regenerate-prompt-form">
                      <Input
                        value={regeneratePrompt}
                        onChange={(e) => setRegeneratePrompt(e.target.value)}
                        placeholder="Describe the new image..."
                        className="flex-1 h-9 rounded-lg border-[#e5e5ec] dark:border-border text-[13px]"
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault();
                            handleRegenerateImage();
                          }
                        }}
                        disabled={isRegenerating}
                        autoFocus
                        data-testid="regenerate-prompt-input"
                      />
                      <Button
                        size="sm"
                        className="h-9 rounded-lg px-3 bg-linear-to-r from-[#ff9494] to-[#ef4444] to-70% hover:from-[#ff8080] hover:to-[#dc2626] text-white text-[12px] font-semibold cursor-pointer"
                        onClick={handleRegenerateImage}
                        disabled={isRegenerating || !regeneratePrompt.trim()}
                        data-testid="regenerate-submit-button"
                      >
                        {isRegenerating ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Sparkles className="h-3.5 w-3.5" />
                        )}
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-9 rounded-lg px-2 text-[#677087] hover:text-[#20263a] cursor-pointer"
                        onClick={() => {
                          setShowRegeneratePrompt(false);
                          setRegeneratePrompt("");
                        }}
                        disabled={isRegenerating}
                      >
                        <X className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  )}
                </div>
              )}

              <label className="text-[14px] font-semibold text-[#252528] dark:text-foreground leading-[1.2]">
                Caption
              </label>
              <div
                className={cn(
                  "relative overflow-hidden rounded-xl border transition-shadow duration-500",
                  showMediaSection ? "h-32" : "flex-1 min-h-32",
                  captionAiEdited
                    ? "border-purple-300 dark:border-purple-500/50 shadow-[0_0_12px_rgba(160,124,254,0.35),0_0_4px_rgba(254,143,181,0.25)]"
                    : "border-[#e5e5ec] dark:border-border",
                )}
              >
                {captionAiEdited && (
                  <ShineBorder shineColor={["#A07CFE", "#FE8FB5", "#FFBE7B"]} borderWidth={2} duration={8} />
                )}
                {/* Highlight overlay - same pattern as instagram-preview renderCaption */}
                <div
                  ref={overlayRef}
                  aria-hidden="true"
                  className={cn(
                    "absolute inset-0 p-3 text-[14px] font-medium leading-[1.3] whitespace-pre-wrap wrap-break-word overflow-y-scroll pointer-events-none select-none text-[#363d53] dark:text-foreground transition-opacity duration-300",
                    isAnimatingCaption ? "opacity-0 delay-0" : "opacity-100 delay-300",
                  )}
                  dangerouslySetInnerHTML={{ __html: buildHashtagHTML(editCaption) }}
                />
                {/* AI text animation overlay - shown briefly after AI updates caption */}
                <AnimatePresence>
                  {isAnimatingCaption && (
                    <motion.div
                      initial={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="absolute inset-0 p-3 overflow-y-scroll pointer-events-none select-none z-10"
                    >
                      <TextAnimate
                        animation="blurInUp"
                        by="word"
                        once
                        as="p"
                        startOnView={false}
                        duration={0.6}
                        className="text-[14px] font-medium leading-[1.3] whitespace-pre-wrap text-[#363d53] dark:text-foreground"
                        segmentClassName="inline-block"
                      >
                        {editCaption}
                      </TextAnimate>
                    </motion.div>
                  )}
                </AnimatePresence>
                {/* AI caption loading overlay - matches image regeneration style */}
                <AnimatePresence>
                  {activeAiAction && (
                    <motion.div
                      className="absolute inset-0 rounded-xl bg-black/50 backdrop-blur-md flex flex-col items-center justify-center z-20 gap-3"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      data-testid="caption-loading-overlay"
                    >
                      <div className="relative flex items-center justify-center">
                        <motion.div
                          className="absolute h-14 w-14 rounded-full bg-white/10"
                          animate={{
                            scale: [1, 1.4, 1],
                            opacity: [0.3, 0, 0.3],
                          }}
                          transition={{
                            duration: 2.5,
                            repeat: Infinity,
                            ease: "easeInOut",
                          }}
                        />
                        <motion.div
                          className="absolute h-10 w-10 rounded-full bg-white/15"
                          animate={{
                            scale: [1, 1.2, 1],
                            opacity: [0.4, 0.1, 0.4],
                          }}
                          transition={{
                            duration: 2,
                            repeat: Infinity,
                            ease: "easeInOut",
                          }}
                        />
                        <motion.div
                          animate={{
                            scale: [1, 1.1, 1],
                            opacity: [0.8, 1, 0.8],
                          }}
                          transition={{
                            duration: 2,
                            repeat: Infinity,
                            ease: "easeInOut",
                          }}
                        >
                          <SparkleCluster className="h-7 w-7 text-white drop-shadow-[0_0_14px_rgba(255,255,255,0.7)]" />
                        </motion.div>
                      </div>
                      <motion.span
                        className="text-[12px] font-semibold text-white/90"
                        animate={{ opacity: [0.5, 1, 0.5] }}
                        transition={{
                          duration: 2,
                          repeat: Infinity,
                          ease: "easeInOut",
                        }}
                      >
                        Enhancing caption...
                      </motion.span>
                    </motion.div>
                  )}
                </AnimatePresence>
                {/* Transparent textarea on top */}
                <textarea
                  value={editCaption}
                  onChange={(e) => {
                    setEditCaption(e.target.value);
                    if (isAnimatingCaption) {
                      setIsAnimatingCaption(false);
                      if (captionAnimTimerRef.current) clearTimeout(captionAnimTimerRef.current);
                    }
                  }}
                  onScroll={(e) => {
                    if (overlayRef.current) overlayRef.current.scrollTop = e.currentTarget.scrollTop;
                  }}
                  placeholder="Write your caption..."
                  spellCheck={false}
                  className="absolute inset-0 w-full h-full p-3 text-[14px] font-medium leading-[1.3] resize-none bg-transparent text-transparent caret-[#363d53] dark:caret-white outline-none placeholder:text-muted-foreground overflow-y-scroll font-[inherit] tracking-[inherit] [word-spacing:inherit]"
                  data-testid="caption-textarea"
                />
              </div>
              <div className="text-[12px] font-medium text-[#677087] dark:text-muted-foreground leading-[1.2]">
                <span>{editCaption.length} characters</span>
              </div>
            </div>
          </div>

          {/* Right column - AI Assistant */}
          <div className="relative rounded-xl p-0.5 w-full md:w-[336px] shrink-0 overflow-hidden">
            {/* Animated gradient border ring */}
            <motion.div
              className="absolute inset-[-50%] rounded-xl"
              style={{
                background:
                  "conic-gradient(from 0deg at 50% 50%, transparent 0%, transparent 28%, #ff004f 34%, #b53bff 42%, transparent 47%, transparent 53%, #7c5fff 58%, #7c5fff 66%, transparent 72%, transparent 100%)",
              }}
              animate={{ rotate: 360 }}
              transition={{
                duration: 10,
                repeat: Infinity,
                ease: "linear",
              }}
            />
            <div className="relative rounded-[10px] bg-white dark:bg-accent p-3.5 flex flex-col gap-4 h-full">
              {/* AI Assistant header */}
              <div className="flex items-center gap-2">
                <NewAiIcon className="w-5 h-5 text-purple-500" />
                <span className="text-[14px] font-semibold text-[#20263a] dark:text-foreground leading-[1.2]">
                  AI Assistant
                </span>
              </div>

              {/* AI Actions */}
              <div className="flex flex-col gap-2 sm:gap-3">
                {AI_ACTIONS.map((action) => {
                  const Icon = action.icon;
                  const isRewrite = action.id === "rewrite";

                  const isActionLoading = activeAiAction === action.id;
                  const isAnyLoading = improveContent.isLoading;

                  if (isRewrite) {
                    return (
                      <DropdownMenu key={action.id} modal={false}>
                        <DropdownMenuTrigger asChild disabled={isAnyLoading}>
                          <button
                            disabled={isAnyLoading}
                            className="bg-white dark:bg-accent border border-[#e5e5ec] dark:border-border rounded-xl p-2 flex items-center gap-1.5 hover:bg-[#f9f9f9] dark:hover:bg-muted transition-colors cursor-pointer w-full text-left disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <div className="h-9 w-9 flex items-center justify-center shrink-0">
                              {isActionLoading ? (
                                <Loader2 className="h-4 w-4 text-[#677087] animate-spin" />
                              ) : (
                                <Icon className="h-4 w-4 text-[#677087]" />
                              )}
                            </div>
                            <div className="flex flex-col gap-1 sm:gap-1.5 flex-1">
                              <span className="text-[14px] font-semibold text-[#20263a] dark:text-foreground leading-[1.16]">
                                {isActionLoading ? "Rewriting..." : action.title}
                              </span>
                              <span className="text-[12px] font-medium text-[#677087] dark:text-muted-foreground leading-[1.2]">
                                {action.description}
                              </span>
                            </div>
                            <ChevronDown className="h-4 w-4 text-[#677087] shrink-0" />
                          </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                          align="start"
                          sideOffset={4}
                          className="w-(--radix-dropdown-menu-trigger-width) rounded-xl border-[#e5e5ec] dark:border-border bg-white dark:bg-accent p-1.5"
                        >
                          {TONE_OPTIONS.map((tone) => (
                            <DropdownMenuItem
                              key={tone}
                              onClick={() => handleAiAction("rewrite", tone)}
                              className="rounded-lg px-3 py-1.5 sm:py-2.5 cursor-pointer text-[14px] font-medium text-[#20263a] dark:text-foreground"
                            >
                              {tone}
                            </DropdownMenuItem>
                          ))}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    );
                  }

                  return (
                    <button
                      key={action.id}
                      onClick={() => handleAiAction(action.id)}
                      disabled={isAnyLoading}
                      className="bg-white dark:bg-accent border border-[#e5e5ec] dark:border-border rounded-xl p-2 flex items-center gap-1.5 hover:bg-[#f9f9f9] dark:hover:bg-muted transition-colors cursor-pointer w-full text-left disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <div className="h-9 w-9 flex items-center justify-center shrink-0">
                        {isActionLoading ? (
                          <Loader2 className="h-4 w-4 text-[#677087] animate-spin" />
                        ) : (
                          <Icon className="h-4 w-4 text-[#677087]" />
                        )}
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <span className="text-[14px] font-semibold text-[#20263a] dark:text-foreground leading-[1.16]">
                          {isActionLoading ? "Processing..." : action.title}
                        </span>
                        <span className="text-[12px] font-medium text-[#677087] dark:text-muted-foreground leading-[1.2]">
                          {action.description}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end p-3 sm:p-4 gap-3 shrink-0 border-t border-[#e5e5ec] dark:border-border">
          <Button
            variant="outline"
            className="h-9 sm:h-11 rounded-xl gap-2 border-[#e5e5ec] dark:border-border bg-white dark:bg-accent text-[14px] font-semibold text-[#20263a] dark:text-foreground cursor-pointer"
            onClick={() => handleCloseAttempt(false)}
            disabled={isModalBusy}
          >
            Cancel
          </Button>
          <Button
            className="h-9 sm:h-11 rounded-xl gap-2 bg-linear-to-r from-[#ff9494] to-[#ef4444] to-70% hover:from-[#ff8080] hover:to-[#dc2626] text-white text-[14px] font-semibold cursor-pointer"
            onClick={handleSaveDraft}
            disabled={isSaving}
          >
            <Save className="h-4 w-4" />
            Save
          </Button>
        </div>
      </DialogContent>

      {/* close modal dialog */}
      <Dialog open={showCancelConfirm} onOpenChange={setShowCancelConfirm}>
        <DialogContent className="max-w-[360px] p-5 gap-4 rounded-2xl bg-[#f9f9f9] dark:bg-popover border border-[#e5e5ec] dark:border-border">
          <DialogTitle className="text-[18px] font-semibold text-[#20263a] dark:text-foreground leading-[1.2]">
            Discard changes?
          </DialogTitle>
          <p className="text-[14px] font-medium text-[#677087] dark:text-muted-foreground leading-[1.4]">
            You have unsaved changes. Are you sure you want to discard them? This action cannot be undone.
          </p>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="outline"
              className="h-9 rounded-xl border-[#e5e5ec] dark:border-border bg-white dark:bg-accent text-[13px] font-semibold text-[#20263a] dark:text-foreground cursor-pointer"
              onClick={() => setShowCancelConfirm(false)}
            >
              Keep Editing
            </Button>
            <Button
              className="h-9 rounded-xl bg-red-500 hover:bg-red-600 text-white text-[13px] font-semibold cursor-pointer"
              onClick={confirmClose}
            >
              Discard
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </Dialog>
  );
}
