"use client";

import {
  CalendarClock,
  ChevronDown,
  ChevronRight,
  Clock,
  Film,
  Hash,
  Image as ImageIcon,
  Layers,
  LetterText,
  Loader2,
  Maximize2,
  Minimize2,
  RefreshCw,
  Save,
  Send,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useRef, useState } from "react";
import { toast } from "sonner";
import AiIcon from "@/assets/icons/ai-icon";
import UploadIcon from "@/assets/icons/content-studio/upload.svg";
import FacebookColorfulIcon from "@/assets/logos/facebook-colorful";
import InstagramColorfulIcon from "@/assets/logos/instagram-colorful";
import TiktokColorfulIcon from "@/assets/logos/tiktok-colorful";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useBrandContext } from "@/context/brand-context";
import { CreateScheduleModal } from "@/features/aisha-scheduler/components/create-schedule-modal";
import { useCreateAishaAIContent, useImproveContent, useUpdateAishaAIContent } from "@/features/aisha-scheduler/hooks";
import { ImproveContentAction } from "@/features/aisha-scheduler/types";
import { PublishDialog } from "@/features/content-assistant/components/publish-dialog";
import { renderHashtags } from "@/features/content-assistant/utils/render-hashtags";
import type { PostType } from "@/features/scheduling/types";
import { uploadToCloudinary } from "@/lib/cloudinary";
import { cn } from "@/lib/utils";
import { getErrorMessage } from "@/utils/error";

const PLATFORM_ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  facebook: FacebookColorfulIcon,
  instagram: InstagramColorfulIcon,
  tiktok: TiktokColorfulIcon,
};

const CONTENT_TYPE_ICON_MAP: Record<string, typeof ImageIcon> = {
  post: LetterText,
  image: ImageIcon,
  reel: Film,
  carousel: Layers,
  story: Clock,
};

const CONTENT_TYPE_LABELS: Record<string, string> = {
  post: "Post",
  image: "Image",
  reel: "Reel",
  carousel: "Carousel",
  story: "Story",
};

const MEDIA_CONFIG: Record<
  string,
  {
    accept: string;
    formatText: string;
    mediaType: "image" | "video";
    maxSizeMB?: number;
  } | null
> = {
  post: null,
  image: {
    accept: "image/jpeg,image/png,image/gif",
    formatText: "Supported format: JPG, PNG",
    mediaType: "image",
  },
  reel: {
    accept: "video/*",
    formatText: "Supported format: All video formats (max 200MB)",
    mediaType: "video",
    maxSizeMB: 200,
  },
};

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
    description: "Generate relevant hashtags",
    icon: Hash,
  },
] as const;

const TONE_OPTIONS = ["Professional", "Casual", "Friendly", "Witty", "Formal"] as const;

const PUBLISH_CONTENT_TYPE_MAP: Record<string, "text" | "image" | "video"> = {
  post: "text",
  image: "image",
  reel: "video",
};

const SCHEDULE_POST_TYPE_MAP: Record<string, PostType> = {
  post: "Post",
  image: "Image",
  reel: "Reel",
};

const ACTION_TO_ENUM: Record<string, ImproveContentAction> = {
  improve: ImproveContentAction.Improve,
  rewrite: ImproveContentAction.RewriteTone,
  shorten: ImproveContentAction.Shorten,
  expand: ImproveContentAction.Expand,
  hashtags: ImproveContentAction.AddHashtags,
};

export default function CreateContentPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { selectedBrand } = useBrandContext();

  const contentStudioTab = (tab: string) => `/brands/${selectedBrand?.brandId}/content-studio?tab=${tab}`;

  // Read params from URL
  const platforms = searchParams.get("platforms")?.split(",").filter(Boolean) || [];
  const contentType = searchParams.get("contentType") || "post";
  // Remote media URL pre-filled from Product Workbench — uploaded to Cloudinary lazily on save
  const sourceMediaUrl = searchParams.get("mediaUrl") || null;

  // State
  const [caption, setCaption] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [activeAiAction, setActiveAiAction] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [savedContentId, setSavedContentId] = useState<number | null>(null);
  const [showPublishDialog, setShowPublishDialog] = useState(false);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const captionOverlayRef = useRef<HTMLDivElement>(null);

  // Hooks
  const improveContent = useImproveContent();
  const createContent = useCreateAishaAIContent();
  const updateContent = useUpdateAishaAIContent();

  // Content type info
  const ContentTypeIcon = CONTENT_TYPE_ICON_MAP[contentType] || ImageIcon;
  const contentTypeLabel = CONTENT_TYPE_LABELS[contentType] || "Post";
  const mediaConfig = MEDIA_CONFIG[contentType] ?? null;
  const showMediaUpload = mediaConfig !== null;

  // File handling
  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      if (mediaConfig?.maxSizeMB && file.size > mediaConfig.maxSizeMB * 1024 * 1024) {
        toast.error(`File too large. Maximum size is ${mediaConfig.maxSizeMB}MB.`);
        if (fileInputRef.current) fileInputRef.current.value = "";
        return;
      }
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    },
    [mediaConfig],
  );

  const handleRemoveFile = useCallback(() => {
    setSelectedFile(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }, [previewUrl]);

  // Save content (shared by Save Draft, Publish Now, Schedule)
  const saveContent = async (): Promise<number> => {
    let mediaUrl = "";
    if (selectedFile && mediaConfig) {
      const resourceType = mediaConfig.mediaType === "video" ? "video" : "image";
      mediaUrl = await uploadToCloudinary(selectedFile, resourceType);
    } else if (sourceMediaUrl && mediaConfig) {
      // Lazily upload the AI-generated CDN URL to Cloudinary for a stable URL
      const resourceType = mediaConfig.mediaType === "video" ? "video" : "image";
      const response = await fetch(sourceMediaUrl);
      const blob = await response.blob();
      const ext = mediaConfig.mediaType === "video" ? "mp4" : "jpg";
      const file = new File([blob], `generation-output.${ext}`, { type: blob.type });
      mediaUrl = await uploadToCloudinary(file, resourceType);
    }

    if (savedContentId) {
      await updateContent.mutateAsync({
        bentoAIContentId: savedContentId,
        textContent: caption,
        mediaUrl,
      });
      return savedContentId;
    } else {
      const result = await createContent.mutateAsync({
        textContent: caption,
        mediaUrl,
      });
      setSavedContentId(result.id);
      return result.id;
    }
  };

  const validateContent = (): boolean => {
    const hasMedia = !!selectedFile || !!sourceMediaUrl;
    if (showMediaUpload && !hasMedia) {
      toast.info("Please upload media before proceeding.");
      return false;
    }
    if (!caption.trim() && !hasMedia) {
      toast.info("Add a caption or media before proceeding.");
      return false;
    }
    return true;
  };

  const handleSaveDraft = async () => {
    if (!validateContent()) return;
    setIsSaving(true);
    try {
      await saveContent();
      toast.success("Draft saved successfully!");
      router.push(contentStudioTab("unscheduled"));
    } catch (error: unknown) {
      toast.error(getErrorMessage(error) || "Failed to save draft");
    } finally {
      setIsSaving(false);
    }
  };

  const handlePublishNow = () => {
    if (!validateContent()) return;
    setShowPublishDialog(true);
  };

  const handleSchedulePost = () => {
    if (!validateContent()) return;
    setShowScheduleModal(true);
  };

  // AI Actions
  const handleAiAction = (actionId: string, toneType?: string) => {
    const action = ACTION_TO_ENUM[actionId];
    if (!action || !caption.trim()) {
      if (!caption.trim()) toast.info("Write a caption first to use AI.");
      return;
    }
    setActiveAiAction(actionId);
    improveContent.mutate(
      { textContent: caption, toneType: toneType || "", action },
      {
        onSuccess: (data) => {
          setCaption(data);
          setActiveAiAction(null);
        },
        onError: () => {
          setActiveAiAction(null);
        },
      },
    );
  };

  return (
    <div className="flex flex-col h-[calc(100vh-6.5rem)]">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-3 px-5 pb-2 shrink-0">
        <button
          type="button"
          onClick={() => router.push(contentStudioTab("unscheduled"))}
          className="text-xl font-medium text-[#4e566d] dark:text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
        >
          Content Studio
        </button>
        <ChevronRight aria-hidden="true" className="h-4 w-4 text-[#4e566d] dark:text-muted-foreground" />
        <span aria-current="page" className="text-xl font-semibold text-[#20263a] dark:text-primary">
          Create Content
        </span>
      </nav>

      {/* Main content container */}
      <div className="flex flex-col flex-1 min-h-0 bg-[#F6F6F6] dark:bg-card rounded-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 shrink-0 bg-[rgba(255,255,255,0.4)] dark:bg-accent/40 rounded-t-2xl">
          <div className="flex items-center gap-3.5">
            {selectedBrand && (
              <div className="flex items-center gap-2">
                <Avatar className="h-10 w-10">
                  <AvatarImage src={selectedBrand.logoUrl ?? undefined} alt={selectedBrand.name} />
                  <AvatarFallback className="text-sm font-semibold">
                    {selectedBrand.name.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex flex-col gap-2">
                  <span className="text-base font-semibold text-[#20263a] dark:text-primary leading-none">
                    {selectedBrand.name}
                  </span>
                  <div className="flex items-center gap-1">
                    <ContentTypeIcon aria-hidden="true" className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="text-sm font-medium text-muted-foreground tracking-tight">{contentTypeLabel}</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Platform icons — white circles with shadow, overlapping */}
          <ul className="flex items-center pr-[11px] list-none m-0 p-0" aria-label="Selected platforms">
            {platforms.map((platform) => {
              const Icon = PLATFORM_ICON_MAP[platform];
              if (!Icon) return null;
              return (
                <li
                  key={platform}
                  aria-label={platform}
                  className="size-10 -mr-[11px] rounded-full bg-white dark:bg-accent drop-shadow-[0px_1px_2.2px_rgba(0,0,0,0.1)] flex items-center justify-center [&_svg_g[filter]]:filter-none! [&_svg_rect]:hidden"
                >
                  <Icon aria-hidden="true" className="size-7" />
                </li>
              );
            })}
          </ul>
        </div>

        {/* Main Content - responsive grid */}
        <div className="flex-1 p-4 2xl:p-6 min-h-0 overflow-y-auto">
          <div
            className={cn(
              "grid gap-4 h-full",
              showMediaUpload
                ? "grid-cols-1 sm:grid-cols-1 md:grid-cols-[1fr_18rem] lg:grid-cols-[1fr_20rem] xl:grid-cols-[1fr_22rem] 2xl:grid-cols-[22rem_1fr_22rem]"
                : "grid-cols-1 sm:grid-cols-1 md:grid-cols-[1fr_18rem] lg:grid-cols-[1fr_20rem] xl:grid-cols-[1fr_22rem]",
            )}
          >
            {/* Media Upload — hidden for text posts */}
            {showMediaUpload && (
              <div
                className={cn(
                  "md:col-span-2 2xl:col-span-1",
                  "min-h-56 sm:min-h-64 md:min-h-80 2xl:min-h-0",
                  "md:max-w-lg md:mx-auto lg:max-w-xl 2xl:max-w-none 2xl:mx-0",
                  "w-full",
                )}
              >
                <div className="bg-white dark:bg-accent rounded-xl p-4 h-full">
                  {selectedFile && previewUrl ? (
                    <div
                      className={cn(
                        "h-full rounded-xl",
                        "flex flex-col items-center justify-center",
                        "bg-[#F4F5F6] dark:bg-muted/50 overflow-hidden",
                      )}
                      style={{
                        backgroundImage: `url("data:image/svg+xml,%3csvg width='100%25' height='100%25' xmlns='http://www.w3.org/2000/svg'%3e%3crect width='100%25' height='100%25' fill='none' rx='12' ry='12' stroke='%233B5CCC' stroke-width='1.5' stroke-dasharray='8%2c 6' stroke-linecap='round'/%3e%3c/svg%3e")`,
                      }}
                    >
                      <div className="relative w-full h-full p-4">
                        <div className="relative w-full h-full rounded-xl overflow-hidden bg-muted">
                          {mediaConfig?.mediaType === "video" ? (
                            // biome-ignore lint/a11y/useMediaCaption: user-uploaded preview video does not have captions
                            <video
                              src={previewUrl}
                              controls
                              className="absolute inset-0 w-full h-full object-contain"
                            />
                          ) : (
                            <Image src={previewUrl} alt="Preview" fill className="object-contain" />
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={handleRemoveFile}
                          aria-label="Remove media"
                          className="absolute top-6 right-6 h-7 w-7 rounded-full bg-background/80 dark:bg-accent/80 backdrop-blur flex items-center justify-center hover:bg-background dark:hover:bg-accent transition-colors cursor-pointer"
                        >
                          <X aria-hidden="true" className="h-4 w-4 text-muted-foreground" />
                        </button>
                      </div>
                    </div>
                  ) : sourceMediaUrl ? (
                    <div
                      className={cn(
                        "h-full rounded-xl",
                        "flex flex-col items-center justify-center",
                        "bg-[#F4F5F6] dark:bg-muted/50 overflow-hidden",
                      )}
                      style={{
                        backgroundImage: `url("data:image/svg+xml,%3csvg width='100%25' height='100%25' xmlns='http://www.w3.org/2000/svg'%3e%3crect width='100%25' height='100%25' fill='none' rx='12' ry='12' stroke='%233B5CCC' stroke-width='1.5' stroke-dasharray='8%2c 6' stroke-linecap='round'/%3e%3c/svg%3e")`,
                      }}
                    >
                      <div className="relative w-full h-full p-4">
                        <div className="relative w-full h-full rounded-xl overflow-hidden bg-muted">
                          {mediaConfig?.mediaType === "video" ? (
                            // biome-ignore lint/a11y/useMediaCaption: AI-generated preview video does not have captions
                            <video
                              src={sourceMediaUrl}
                              controls
                              className="absolute inset-0 w-full h-full object-contain"
                            />
                          ) : (
                            // eslint-disable-next-line @next/next/no-img-element -- generation output URLs from external AI CDNs whose domains are unknown at build time
                            <img
                              src={sourceMediaUrl}
                              alt="Generation output preview"
                              className="absolute inset-0 w-full h-full object-contain"
                            />
                          )}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className={cn(
                        "h-full w-full rounded-xl",
                        "flex flex-col items-center justify-center",
                        "bg-[#F4F5F6] dark:bg-muted/50 overflow-hidden",
                        "cursor-pointer hover:opacity-80 transition-opacity",
                      )}
                      style={{
                        backgroundImage: `url("data:image/svg+xml,%3csvg width='100%25' height='100%25' xmlns='http://www.w3.org/2000/svg'%3e%3crect width='100%25' height='100%25' fill='none' rx='12' ry='12' stroke='%233B5CCC' stroke-width='1.5' stroke-dasharray='8%2c 6' stroke-linecap='round'/%3e%3c/svg%3e")`,
                      }}
                    >
                      <div className="flex flex-col items-center gap-7">
                        <Image src={UploadIcon} alt="Upload" width={64} height={35} />
                        <div className="flex flex-col items-center gap-5">
                          <div className="text-center space-y-1.5">
                            <p className="text-lg font-medium text-[#20263a] dark:text-primary">
                              Select media to Upload
                            </p>
                            <p className="text-xs font-normal text-muted-foreground">{mediaConfig?.formatText}</p>
                          </div>
                          <span
                            aria-hidden="true"
                            className="rounded-xl bg-linear-to-r from-[#ff9494] to-[#ef4444] to-70% hover:from-[#ff8080] hover:to-[#dc2626] text-white gap-2 px-3 py-3 text-sm font-semibold inline-flex items-center"
                          >
                            Select File
                            <Upload className="h-3.5 w-3.5" />
                          </span>
                        </div>
                      </div>
                    </button>
                  )}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept={mediaConfig?.accept}
                    onChange={handleFileSelect}
                    aria-label="Upload media file"
                    className="hidden"
                  />
                </div>
              </div>
            )}

            {/* Caption & Hashtags */}
            <div className="min-h-48">
              <div className="bg-white dark:bg-accent rounded-xl p-3.5 h-full flex flex-col">
                <div className="flex flex-col flex-1 min-h-0 gap-3">
                  <label htmlFor="caption-input" className="text-sm font-medium text-[#20263a] dark:text-primary">
                    Caption & Hashtags
                  </label>
                  <div className="relative flex-1 min-h-0 bg-white dark:bg-accent border border-border rounded-xl p-3">
                    {/* Highlight overlay for hashtags */}
                    <div
                      ref={captionOverlayRef}
                      aria-hidden="true"
                      className="absolute inset-0 p-3 text-sm font-normal leading-[1.5] whitespace-pre-wrap wrap-break-word overflow-y-auto pointer-events-none select-none text-foreground"
                    >
                      {renderHashtags(caption)}{" "}
                    </div>
                    {/* Transparent textarea on top */}
                    <textarea
                      id="caption-input"
                      value={caption}
                      onChange={(e) => setCaption(e.target.value)}
                      onScroll={(e) => {
                        if (captionOverlayRef.current) captionOverlayRef.current.scrollTop = e.currentTarget.scrollTop;
                      }}
                      placeholder="Write your caption here..."
                      spellCheck={false}
                      className="relative w-full h-full text-sm font-normal leading-[1.5] resize-none bg-transparent text-transparent caret-foreground outline-none placeholder:text-muted-foreground overflow-y-auto font-[inherit] tracking-[inherit] [word-spacing:inherit]"
                      data-testid="caption-input"
                    />
                  </div>
                </div>
                <div className="flex items-center justify-between pt-2">
                  <span className="text-xs font-normal text-muted-foreground">{caption.length} characters</span>
                  <span className="text-xs font-normal text-muted-foreground">
                    Recommended: 125-150 for best engagement
                  </span>
                </div>
              </div>
            </div>

            {/* AI Assistant */}
            <div>
              <div className="relative rounded-2xl p-0.5 h-full">
                {/* Gradient border */}
                <div
                  className="absolute inset-0 rounded-2xl"
                  style={{
                    background:
                      "conic-gradient(from 180deg at 50% 50%, transparent 0%, transparent 28%, #ff004f 34%, #b53bff 42%, transparent 47%, transparent 53%, #7c5fff 58%, #7c5fff 66%, transparent 72%, transparent 100%)",
                    mask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
                    maskComposite: "exclude",
                    WebkitMaskComposite: "xor",
                    padding: "2px",
                  }}
                />
                <div className="relative rounded-[14px] bg-white dark:bg-accent p-3.5 h-full flex flex-col">
                  {/* Header */}
                  <div className="space-y-2.5 mb-4">
                    <div className="flex items-center gap-2">
                      <AiIcon className="w-5.5 h-5" />
                      <span className="text-sm font-medium text-[#20263a] dark:text-primary">AI Assistant</span>
                    </div>
                    <p className="text-xs font-normal text-muted-foreground leading-relaxed">
                      Use AI to enhance your content. Select an action below to improve your caption.
                    </p>
                  </div>

                  {/* Actions */}
                  <ScrollArea className="flex-1 min-h-65">
                    <div className="flex flex-col gap-3">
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
                                  type="button"
                                  disabled={isAnyLoading}
                                  className={cn(
                                    "bg-white dark:bg-accent border border-border rounded-xl p-2.5 flex items-center gap-2",
                                    "hover:bg-muted/50 dark:hover:bg-muted transition-colors cursor-pointer w-full text-left",
                                    "disabled:opacity-50 disabled:cursor-not-allowed",
                                  )}
                                >
                                  <div className="h-9 w-9 flex items-center justify-center shrink-0">
                                    {isActionLoading ? (
                                      <Loader2 className="h-4 w-4 text-muted-foreground animate-spin" />
                                    ) : (
                                      <Icon className="h-4 w-4 text-muted-foreground" />
                                    )}
                                  </div>
                                  <div className="flex flex-col gap-1 flex-1">
                                    <span className="text-sm font-medium text-[#20263a] dark:text-primary">
                                      {isActionLoading ? "Rewriting..." : action.title}
                                    </span>
                                    <span className="text-xs font-normal text-muted-foreground">
                                      {action.description}
                                    </span>
                                  </div>
                                  <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />
                                </button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent
                                align="start"
                                sideOffset={4}
                                className="w-(--radix-dropdown-menu-trigger-width) rounded-xl border-border bg-background dark:bg-accent p-1.5"
                              >
                                {TONE_OPTIONS.map((tone) => (
                                  <DropdownMenuItem
                                    key={tone}
                                    onClick={() => handleAiAction("rewrite", tone)}
                                    className="rounded-lg px-3 py-2.5 cursor-pointer text-sm font-medium text-[#20263a] dark:text-primary"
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
                            type="button"
                            key={action.id}
                            onClick={() => handleAiAction(action.id)}
                            disabled={isAnyLoading}
                            className={cn(
                              "bg-white dark:bg-accent border border-border rounded-xl p-2.5 flex items-center gap-2",
                              "hover:bg-muted/50 dark:hover:bg-muted transition-colors cursor-pointer w-full text-left",
                              "disabled:opacity-50 disabled:cursor-not-allowed",
                            )}
                          >
                            <div className="h-9 w-9 flex items-center justify-center shrink-0">
                              {isActionLoading ? (
                                <Loader2 className="h-4 w-4 text-muted-foreground animate-spin" />
                              ) : (
                                <Icon className="h-4 w-4 text-muted-foreground" />
                              )}
                            </div>
                            <div className="flex flex-col gap-1">
                              <span className="text-sm font-medium text-[#20263a] dark:text-primary">
                                {isActionLoading ? "Processing..." : action.title}
                              </span>
                              <span className="text-xs font-normal text-muted-foreground">{action.description}</span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </ScrollArea>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-0 px-4 xl:px-6 py-4 border-t border-border shrink-0 bg-white dark:bg-accent rounded-b-2xl">
          <Button
            variant="outline"
            className="h-11 rounded-xl gap-2 bg-white dark:bg-accent border-border font-medium text-sm text-[#20263a] dark:text-primary cursor-pointer"
            disabled={isSaving}
            onClick={handleSaveDraft}
          >
            {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            {isSaving ? "Saving..." : "Save"}
          </Button>
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <Button
              className="flex-1 sm:flex-none h-11 rounded-xl gap-2 bg-linear-to-r from-[#ff9494] to-[#ef4444] hover:from-[#ff8080] hover:to-[#dc2626] text-white font-medium text-sm cursor-pointer"
              onClick={handlePublishNow}
            >
              <Send className="h-4 w-4" />
              Publish Now
            </Button>
            <Button
              variant="outline"
              className="flex-1 sm:flex-none h-11 rounded-xl gap-2 font-medium text-sm cursor-pointer border-primary text-primary bg-primary/10 hover:bg-primary/20 hover:text-primary/90 "
              onClick={handleSchedulePost}
            >
              <CalendarClock className="h-4 w-4" />
              Schedule Post
            </Button>
          </div>
        </div>
      </div>

      {/* Publish Dialog */}
      <PublishDialog
        open={showPublishDialog}
        onOpenChange={setShowPublishDialog}
        contentType={PUBLISH_CONTENT_TYPE_MAP[contentType] || "text"}
        platforms={platforms}
        bentoAIContentId={savedContentId ?? undefined}
        onPublishSuccess={() => router.push(contentStudioTab("published"))}
        onSaveContent={saveContent}
      />

      {/* Schedule Modal */}
      <CreateScheduleModal
        open={showScheduleModal}
        onOpenChange={setShowScheduleModal}
        postType={SCHEDULE_POST_TYPE_MAP[contentType] || "Post"}
        caption={caption}
        platforms={platforms}
        bentoAIContentId={savedContentId ?? undefined}
        onScheduleSuccess={() => router.push(contentStudioTab("scheduled"))}
        onSaveContent={saveContent}
      />
    </div>
  );
}
