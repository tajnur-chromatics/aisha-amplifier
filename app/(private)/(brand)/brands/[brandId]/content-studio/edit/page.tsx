"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useUpdateAishaAIContent } from "@/features/aisha-scheduler/hooks";
import type { AishaScheduler } from "@/features/aisha-scheduler/types";
import { AishaContentType } from "@/features/aisha-scheduler/types";
import { uploadToCloudinary } from "@/lib/cloudinary";
import { cn } from "@/lib/utils";
import {
  ArrowLeft,
  RefreshCw,
  Upload,
  Trash2,
  X,
  Save,
  Image as ImageIcon,
  Loader2,
} from "lucide-react";
import AiIcon from "@/assets/icons/ai-icon";
import { toast } from "sonner";
import { EDIT_POST_DATA_KEY } from "../../../../../../../features/content-studio/types";

type EditTab = "caption" | "creative";

const CHARACTER_LIMIT = 300;

const GOAL_OPTIONS = [
  { id: "increase-engagement", label: "Increase Engagement" },
  { id: "drive-sales", label: "Drive Sales" },
  { id: "grow-followers", label: "Grow Followers" },
  { id: "promote-product", label: "Promote Product" },
  { id: "build-awareness", label: "Build Awareness" },
] as const;

const TONE_OPTIONS = [
  "Professional",
  "Casual",
  "Friendly",
  "Witty",
  "Formal",
  "Luxurious",
  "Inspirational",
  "Humorous",
] as const;

export default function EditPostPage() {
  const router = useRouter();

  // Post data from sessionStorage
  const [post, setPost] = useState<AishaScheduler | null>(null);

  // Tab state
  const [activeTab, setActiveTab] = useState<EditTab>("caption");

  // Content state
  const [caption, setCaption] = useState("");
  const [hashtags, setHashtags] = useState<string[]>([]);
  const [hashtagInput, setHashtagInput] = useState("");
  const [callToAction, setCallToAction] = useState("");
  const [sameCaptionForAll, setSameCaptionForAll] = useState(true);

  // Media state
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploadedMediaUrl, setUploadedMediaUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // AI Assistant context state
  const [campaignGoal, setCampaignGoal] = useState("increase-engagement");
  const [productTopic, setProductTopic] = useState("");
  const [targetAudience, setTargetAudience] = useState("");
  const [tone, setTone] = useState("luxurious");

  // Hooks
  const updateContent = useUpdateAishaAIContent();

  // Hydrate from sessionStorage on mount
  useEffect(() => {
    try {
      const stored = sessionStorage.getItem(EDIT_POST_DATA_KEY);
      if (stored) {
        const parsed: AishaScheduler = JSON.parse(stored);
        setPost(parsed);

        // Populate content fields
        const text = parsed.content.textContent || "";
        // Extract hashtags from caption
        const foundHashtags = text.match(/#[\w']+/g) || [];
        const captionWithoutHashtags = text.replace(/#[\w']+/g, "").trim();

        setCaption(captionWithoutHashtags || text);
        setHashtags(foundHashtags);
        setPreviewUrl(parsed.content.mediaUrl || null);

        sessionStorage.removeItem(EDIT_POST_DATA_KEY);
      }
    } catch {
      // Silently fail
    }
  }, []);

  // File handling — upload to Cloudinary immediately on selection
  const handleFileSelect = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      // Show local preview immediately
      const blobUrl = URL.createObjectURL(file);
      setPreviewUrl(blobUrl);
      setIsUploading(true);

      try {
        const isVideo = post?.content.contentType === AishaContentType.Video;
        const cloudinaryUrl = await uploadToCloudinary(
          file,
          isVideo ? "video" : "image",
        );
        setUploadedMediaUrl(cloudinaryUrl);
        toast.success("Media uploaded successfully");
      } catch {
        toast.error("Failed to upload media. Please try again.");
        // Revert to original preview
        URL.revokeObjectURL(blobUrl);
        setPreviewUrl(post?.content.mediaUrl || null);
        setUploadedMediaUrl(null);
      } finally {
        setIsUploading(false);
        if (fileInputRef.current) fileInputRef.current.value = "";
      }
    },
    [post],
  );

  const handleRemoveFile = useCallback(() => {
    if (previewUrl && previewUrl.startsWith("blob:"))
      URL.revokeObjectURL(previewUrl);
    setPreviewUrl(post?.content.mediaUrl || null);
    setUploadedMediaUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }, [previewUrl, post]);

  // Hashtag handling
  const handleAddHashtag = () => {
    const tag = hashtagInput.trim();
    if (!tag) return;
    const formatted = tag.startsWith("#") ? tag : `#${tag}`;
    if (!hashtags.includes(formatted)) {
      setHashtags([...hashtags, formatted]);
    }
    setHashtagInput("");
  };

  const handleRemoveHashtag = (hashtag: string) => {
    setHashtags(hashtags.filter((h) => h !== hashtag));
  };

  const handleHashtagKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAddHashtag();
    }
  };

  // Save draft
  const handleSaveDraft = () => {
    if (!post) return;
    const mediaUrl = uploadedMediaUrl || post.content.mediaUrl || "";
    const fullCaption = [caption, ...hashtags].filter(Boolean).join("\n");
    updateContent.mutate(
      {
        bentoAIContentId: post.bentoAIContentId,
        textContent: fullCaption,
        mediaUrl,
      },
      {
        onSuccess: () => {
          router.back();
        },
      },
    );
  };

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)]">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 px-4 xl:px-6 pt-4 pb-2 shrink-0">
        <span className="text-sm text-muted-foreground">Content Studio</span>
        <span aria-hidden="true" className="text-sm text-muted-foreground">&gt;</span>
        <span aria-current="page" className="text-sm font-semibold text-primary">
          Generate with AI
        </span>
      </nav>

      {/* Back button */}
      <div className="flex items-center px-4 xl:px-6 pb-4 shrink-0">
        <button
          type="button"
          onClick={() => router.back()}
          className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>
      </div>

      {/* Main Content - 3 columns */}
      <div className="flex-1 px-4 xl:px-6 pb-4 min-h-0 overflow-hidden">
        <div className="flex flex-col lg:flex-row gap-4 h-full overflow-y-auto lg:overflow-hidden">
          {/* Left - Media */}
          <div className="lg:w-[20rem] shrink-0 flex flex-col gap-3">
            <span className="text-sm font-semibold text-primary">Media</span>
            <div className="flex-1 rounded-xl border-2 border-dashed border-primary/30 overflow-hidden relative min-h-[16rem]">
              {previewUrl ? (
                <Image
                  src={previewUrl}
                  alt="Post media"
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="flex items-center justify-center h-full text-sm text-muted-foreground">
                  <ImageIcon aria-hidden="true" className="h-10 w-10 text-muted-foreground/30" />
                </div>
              )}
              {isUploading && (
                <div className="absolute inset-0 bg-background/60 flex items-center justify-center">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              )}
            </div>
            <Button
              variant="outline"
              className="h-10 rounded-xl border-[#e5e5ec] dark:border-border font-medium text-sm gap-2"
              onClick={() => {
                // TODO: Call API to regenerate image
              }}
            >
              <RefreshCw className="w-4 h-4" />
              Regenerate image
            </Button>
            <div className="flex gap-3">
              <Button
                variant="outline"
                className="flex-1 h-10 rounded-xl border-[#e5e5ec] dark:border-border font-medium text-sm gap-2"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
              >
                {isUploading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Upload className="w-4 h-4" />
                )}
                {isUploading ? "Uploading..." : "Upload"}
              </Button>
              <Button
                variant="outline"
                className="flex-1 h-10 rounded-xl border-[#e5e5ec] dark:border-border font-medium text-sm gap-2 text-red-500 hover:text-red-600"
                onClick={handleRemoveFile}
              >
                <Trash2 className="w-4 h-4" />
                Delete
              </Button>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/gif,image/webp"
              onChange={handleFileSelect}
              aria-label="Upload media file"
              className="hidden"
            />
          </div>

          {/* Center - Caption & Content */}
          <div className="flex-1 min-w-0 flex flex-col gap-4 min-h-[16rem] lg:min-h-0">
            {/* Tab navigation */}
            <div role="tablist" aria-label="Edit post sections" className="flex h-12 items-center bg-[#f4f5f6] dark:bg-muted rounded-full p-1">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "caption"}
                aria-controls="tab-panel-caption"
                onClick={() => setActiveTab("caption")}
                className={cn(
                  "flex-1 h-full rounded-full text-sm font-medium transition-colors cursor-pointer",
                  activeTab === "caption"
                    ? "bg-white dark:bg-background font-semibold text-[#20263a] dark:text-primary shadow-sm"
                    : "text-[#4e566d] dark:text-muted-foreground",
                )}
              >
                Caption & Hashtag
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "creative"}
                aria-controls="tab-panel-creative"
                onClick={() => setActiveTab("creative")}
                className={cn(
                  "flex-1 h-full rounded-full text-sm font-medium transition-colors cursor-pointer",
                  activeTab === "creative"
                    ? "bg-white dark:bg-background font-semibold text-[#20263a] dark:text-primary shadow-sm"
                    : "text-[#4e566d] dark:text-muted-foreground",
                )}
              >
                Creative Direction
              </button>
            </div>

            {/* Caption & Hashtag tab */}
            {activeTab === "caption" && (
              <div id="tab-panel-caption" role="tabpanel" className="flex-1 flex flex-col gap-4 overflow-y-auto">
                {/* Caption */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label htmlFor="edit-caption" className="text-sm font-semibold text-primary">
                      Caption
                    </label>
                    <div className="flex items-center gap-2">
                      <label htmlFor="same-caption-switch" className="text-xs font-medium text-muted-foreground">
                        Use same caption for every platform
                      </label>
                      <Switch
                        id="same-caption-switch"
                        checked={sameCaptionForAll}
                        onCheckedChange={setSameCaptionForAll}
                      />
                    </div>
                  </div>
                  <Textarea
                    id="edit-caption"
                    value={caption}
                    onChange={(e) => setCaption(e.target.value)}
                    className="min-h-[140px] rounded-xl border-[#e5e5ec] dark:border-border text-sm font-medium resize-none"
                  />
                  <p className="text-xs font-medium text-muted-foreground">
                    {caption.length}/{CHARACTER_LIMIT} Characters Limit
                  </p>
                </div>

                {/* Hashtags */}
                <div className="space-y-2">
                  <label htmlFor="edit-hashtag-input" className="text-sm font-semibold text-primary">
                    Hashtags
                  </label>
                  <div className="flex flex-wrap items-center gap-2 border border-[#e5e5ec] dark:border-border rounded-xl p-3">
                    {hashtags.map((hashtag) => (
                      <span
                        key={hashtag}
                        className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-[#f3f4f6] dark:bg-muted text-sm font-medium text-[#3b5ccc] dark:text-blue-400"
                      >
                        {hashtag}
                        <button
                          type="button"
                          onClick={() => handleRemoveHashtag(hashtag)}
                          aria-label={`Remove ${hashtag}`}
                          className="text-[#3b5ccc]/60 hover:text-[#3b5ccc] dark:text-blue-400/60 dark:hover:text-blue-400 cursor-pointer"
                        >
                          <X aria-hidden="true" className="size-3" />
                        </button>
                      </span>
                    ))}
                    <input
                      id="edit-hashtag-input"
                      value={hashtagInput}
                      onChange={(e) => setHashtagInput(e.target.value)}
                      onKeyDown={handleHashtagKeyDown}
                      placeholder="Add Hashtag..."
                      className="flex-1 min-w-[100px] text-sm font-medium text-foreground placeholder:text-muted-foreground bg-transparent outline-none"
                    />
                  </div>
                </div>

                {/* Call to Action */}
                <div className="space-y-2">
                  <label htmlFor="edit-cta" className="text-sm font-semibold text-primary">
                    Call to Action (optional)
                  </label>
                  <Input
                    id="edit-cta"
                    value={callToAction}
                    onChange={(e) => setCallToAction(e.target.value)}
                    className="h-11 rounded-xl border-[#e5e5ec] dark:border-border text-sm font-medium"
                  />
                </div>
              </div>
            )}

            {/* Creative Direction tab */}
            {activeTab === "creative" && (
              <div id="tab-panel-creative" role="tabpanel" className="flex-1 flex flex-col gap-4 overflow-y-auto">
                <div className="space-y-2.5">
                  <span className="text-sm font-semibold text-primary">
                    Concept
                  </span>
                  <div className="border border-[#e5e5ec] dark:border-border rounded-xl p-3">
                    <p className="text-[13px] font-medium leading-[1.3] text-[#4e566d] dark:text-muted-foreground">
                      No creative direction available for this post.
                    </p>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <span className="text-sm font-semibold text-primary">
                    Visual Plan
                  </span>
                  <div className="border border-[#e5e5ec] dark:border-border rounded-xl p-3">
                    <p className="text-[13px] font-medium leading-[1.3] text-[#4e566d] dark:text-muted-foreground">
                      No visual plan available for this post.
                    </p>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <span className="text-sm font-semibold text-primary">
                    Production Guidance
                  </span>
                  <div className="border border-[#e5e5ec] dark:border-border rounded-xl p-3">
                    <p className="text-[13px] font-medium leading-[1.3] text-[#4e566d] dark:text-muted-foreground">
                      No production guidance available for this post.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right - AI Assistant */}
          <div className="lg:w-[20rem] shrink-0">
            <div className="relative rounded-2xl p-[2px] h-full">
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
              <div className="relative rounded-[14px] bg-background dark:bg-accent p-4 h-full flex flex-col gap-4 overflow-y-auto">
                {/* Header */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <AiIcon className="w-[1.375rem] h-5" />
                    <span className="text-sm font-semibold text-primary">
                      AI Assistant
                    </span>
                  </div>
                  <p className="text-xs font-medium text-muted-foreground leading-relaxed">
                    The more context you provide, the better AI can tailor
                    content to your brand voice and audience preferences.
                  </p>
                </div>

                {/* Campaign Goal */}
                <div className="space-y-2">
                  <label htmlFor="edit-campaign-goal" className="text-sm font-semibold text-primary">
                    Campaign Goal
                  </label>
                  <Select value={campaignGoal} onValueChange={setCampaignGoal}>
                    <SelectTrigger id="edit-campaign-goal" className="h-11 rounded-xl border-[#e5e5ec] dark:border-border text-sm font-medium">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {GOAL_OPTIONS.map((goal) => (
                        <SelectItem key={goal.id} value={goal.id}>
                          {goal.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Product / Topic */}
                <div className="space-y-2">
                  <label htmlFor="edit-product-topic" className="text-sm font-semibold text-primary">
                    Product / Topic
                  </label>
                  <Textarea
                    id="edit-product-topic"
                    value={productTopic}
                    onChange={(e) => setProductTopic(e.target.value)}
                    placeholder="Describe the product, service or topic you want to promote..."
                    className="min-h-[72px] rounded-xl border-[#e5e5ec] dark:border-border text-sm font-medium placeholder:text-muted-foreground resize-none"
                  />
                </div>

                {/* Target Audience */}
                <div className="space-y-2">
                  <label htmlFor="edit-target-audience" className="text-sm font-semibold text-primary">
                    Target Audience
                  </label>
                  <Textarea
                    id="edit-target-audience"
                    value={targetAudience}
                    onChange={(e) => setTargetAudience(e.target.value)}
                    placeholder="e.g., Young professionals aged 25-35, fitness enthusiasts..."
                    className="min-h-[72px] rounded-xl border-[#e5e5ec] dark:border-border text-sm font-medium placeholder:text-muted-foreground resize-none"
                  />
                </div>

                {/* Tone */}
                <div className="space-y-2">
                  <label htmlFor="edit-tone" className="text-sm font-semibold text-primary">
                    Tone
                  </label>
                  <Select value={tone} onValueChange={setTone}>
                    <SelectTrigger id="edit-tone" className="h-11 rounded-xl border-[#e5e5ec] dark:border-border text-sm font-medium">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {TONE_OPTIONS.map((t) => (
                        <SelectItem key={t} value={t.toLowerCase()}>
                          {t}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between px-4 xl:px-6 py-4 border-t border-border shrink-0">
        <Button
          variant="outline"
          className="h-11 rounded-xl gap-2 border-[#e5e5ec] dark:border-border font-semibold text-sm text-primary"
          onClick={() => router.back()}
        >
          <X className="h-4 w-4" />
          Cancel
        </Button>
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            className="h-11 rounded-xl gap-2 border-[#e5e5ec] dark:border-border font-semibold text-sm text-primary"
            onClick={handleSaveDraft}
            disabled={isUploading || updateContent.isLoading}
          >
            {updateContent.isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            {updateContent.isLoading ? "Saving..." : "Save"}
          </Button>
          <Button className="h-11 rounded-xl gap-2 bg-gradient-to-r from-[#ff9494] to-[#ef4444] hover:from-[#ff8080] hover:to-[#dc2626] text-white font-semibold text-sm">
            <RefreshCw className="h-4 w-4" />
            Regenerate Content
          </Button>
        </div>
      </div>
    </div>
  );
}
