"use client";

import {
  CalendarClock,
  ChevronDown,
  ChevronRight,
  Clock,
  Eye,
  Film,
  Hash,
  Heart,
  Image as ImageIcon,
  Layers,
  Loader2,
  Maximize2,
  Megaphone,
  MessageCircle,
  Minimize2,
  MoreVertical,
  Pencil,
  RefreshCw,
  Save,
  Send,
  Share2,
  ShoppingBag,
  Sparkles,
  Trash2,
  Upload,
  Users,
  X,
} from "lucide-react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import AiIcon from "@/assets/icons/ai-icon";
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
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useBrandContext } from "@/context/brand-context";
import { useImproveContent } from "@/features/aisha-scheduler/hooks";
import { ImproveContentAction } from "@/features/aisha-scheduler/types";
import { cn } from "@/lib/utils";
import type { GeneratedAiContent } from "../../../../../../../features/content-studio/types";
import { AI_GENERATED_CONTENT_KEY } from "../../../../../../../features/content-studio/types";

const PLATFORM_ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  facebook: FacebookColorfulIcon,
  instagram: InstagramColorfulIcon,
  tiktok: TiktokColorfulIcon,
};

const CONTENT_TYPE_ICON_MAP: Record<string, typeof ImageIcon> = {
  post: ImageIcon,
  reel: Film,
  carousel: Layers,
  story: Clock,
};

const CONTENT_TYPE_LABELS: Record<string, string> = {
  post: "Post",
  reel: "Reel",
  carousel: "Carousel",
  story: "Story",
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

const CAMPAIGN_GOALS = [
  { id: "increase-engagement", name: "Increase Engagement", icon: Heart },
  { id: "drive-sales", name: "Drive Sales", icon: ShoppingBag },
  { id: "grow-followers", name: "Grow Followers", icon: Users },
  { id: "promote-product", name: "Promote Product", icon: Megaphone },
  { id: "build-awareness", name: "Build Awareness", icon: Eye },
] as const;

const ACTION_TO_ENUM: Record<string, ImproveContentAction> = {
  improve: ImproveContentAction.Improve,
  rewrite: ImproveContentAction.RewriteTone,
  shorten: ImproveContentAction.Shorten,
  expand: ImproveContentAction.Expand,
  hashtags: ImproveContentAction.AddHashtags,
};

const CHARACTER_LIMIT = 300;

export default function GenerateReviewPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { selectedBrand } = useBrandContext();

  // Read params from URL
  const platforms = searchParams.get("platforms")?.split(",").filter(Boolean) || [];
  const contentType = searchParams.get("contentType") || "post";

  // Content type info
  const ContentTypeIcon = CONTENT_TYPE_ICON_MAP[contentType] || ImageIcon;
  const contentTypeLabel = CONTENT_TYPE_LABELS[contentType] || "Post";

  // Content state (initialized empty, hydrated from sessionStorage)
  const [caption, setCaption] = useState("");
  const [hashtags, setHashtags] = useState<string[]>([]);
  const [hashtagInput, setHashtagInput] = useState("");
  const [callToAction, setCallToAction] = useState("");
  const [sameCaptionForAll, setSameCaptionForAll] = useState(true);

  // Preview state
  const [previewPlatform, setPreviewPlatform] = useState(platforms[0] || "facebook");
  const [previewUrl] = useState<string | null>(null);
  const [isEditingMedia, setIsEditingMedia] = useState(false);
  const [editTab, setEditTab] = useState<"caption" | "creative">("caption");

  // AI context form state (edit mode)
  const [campaignGoal, setCampaignGoal] = useState("");
  const [productTopic, setProductTopic] = useState("");
  const [targetAudience, setTargetAudience] = useState("");
  const [editTone, setEditTone] = useState("");

  // Creative direction state (from AI generation)
  const [confidenceScore, setConfidenceScore] = useState(0);
  const [concept, setConcept] = useState("");
  const [visualPlan, setVisualPlan] = useState("");
  const [productionGuidance, setProductionGuidance] = useState("");

  // AI state
  const [activeAiAction, setActiveAiAction] = useState<string | null>(null);
  const improveContent = useImproveContent();

  // Hydrate content from sessionStorage (written by GenerateWithAiModal)
  useEffect(() => {
    try {
      const stored = sessionStorage.getItem(AI_GENERATED_CONTENT_KEY);
      if (stored) {
        const parsed: GeneratedAiContent = JSON.parse(stored);
        setCaption(parsed.caption);
        setHashtags(parsed.hashtags);
        setCallToAction(parsed.callToAction);
        setConfidenceScore(parsed.confidenceScore || 0);
        setConcept(parsed.concept || "");
        setVisualPlan(parsed.visualPlan || "");
        setProductionGuidance(parsed.productionGuidance || "");
        sessionStorage.removeItem(AI_GENERATED_CONTENT_KEY);
      }
    } catch {
      // Silently fail if sessionStorage data is corrupted
    }
  }, []);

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
    <div className="flex flex-col h-[calc(100vh-4rem)]">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-3 px-5 pb-2 shrink-0">
        <button
          type="button"
          onClick={() => router.back()}
          className="text-xl font-medium text-[#4e566d] dark:text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
        >
          Content Studio
        </button>
        <ChevronRight aria-hidden="true" className="h-4 w-4 text-[#4e566d] dark:text-muted-foreground" />
        <span aria-current="page" className="text-xl font-semibold text-[#20263a] dark:text-primary">
          Generate with AI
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
                  <AvatarFallback className="text-sm font-medium">
                    {selectedBrand.name.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex flex-col gap-2">
                  <span className="text-base font-medium text-[#20263a] dark:text-primary leading-none">
                    {selectedBrand.name}
                  </span>
                  <div className="flex items-center gap-1">
                    <ContentTypeIcon aria-hidden="true" className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="text-sm font-normal text-muted-foreground tracking-tight">{contentTypeLabel}</span>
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
                  className="size-10 -mr-[11px] rounded-full bg-white dark:bg-accent drop-shadow-[0px_1px_2.2px_rgba(0,0,0,0.1)] flex items-center justify-center [&_svg_g[filter]]:![filter:none] [&_svg_rect]:hidden"
                >
                  <Icon aria-hidden="true" className="size-7" />
                </li>
              );
            })}
          </ul>
        </div>

        {/* Main Content - 3 columns */}
        <div className="flex-1 p-4 xl:p-6 min-h-0">
          <div className="flex flex-col lg:flex-row gap-4 h-full">
            {/* Left - Preview */}
            <div className="lg:w-[22rem] shrink-0 min-h-[16rem] lg:min-h-0">
              <div className="bg-white dark:bg-accent rounded-xl p-4 h-full flex flex-col gap-3.5">
                {/* Preview header with platform tabs */}
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-[#20263a] dark:text-primary">Preview</span>
                  <div
                    role="tablist"
                    aria-label="Preview platform"
                    className="flex items-center gap-1.5 bg-[#f4f5f6] dark:bg-muted rounded-full h-8 p-[2px]"
                  >
                    {platforms.map((platform) => {
                      const Icon = PLATFORM_ICON_MAP[platform];
                      if (!Icon) return null;
                      return (
                        <button
                          type="button"
                          key={platform}
                          role="tab"
                          aria-selected={previewPlatform === platform}
                          aria-label={`Preview on ${platform}`}
                          onClick={() => setPreviewPlatform(platform)}
                          className={cn(
                            "h-7 w-7 flex items-center justify-center rounded-full transition-colors cursor-pointer overflow-hidden [&_svg_g[filter]]:![filter:none] [&_svg_rect]:hidden",
                            previewPlatform === platform ? "bg-white dark:bg-accent shadow-sm" : "hover:bg-white/50",
                          )}
                        >
                          <Icon aria-hidden="true" className="size-7" />
                        </button>
                      );
                    })}
                  </div>
                </div>

                {isEditingMedia ? (
                  /* Inline edit mode */
                  <div className="flex-1 flex flex-col gap-3.5">
                    <span className="text-sm font-semibold text-[#20263a] dark:text-primary">Media</span>
                    {/* Image with dashed border */}
                    <div
                      className="rounded-[12px] overflow-hidden relative min-h-[12rem] flex-1"
                      style={{
                        border: "1px dashed #3b5ccc",
                        background: "#f4f5f6",
                      }}
                    >
                      {previewUrl ? (
                        <Image src={previewUrl} alt="Preview" fill className="object-cover rounded-[12px]" />
                      ) : (
                        <div className="flex items-center justify-center h-full">
                          <ImageIcon className="h-10 w-10 text-muted-foreground/30" />
                        </div>
                      )}
                    </div>
                    {/* Action buttons */}
                    <div className="flex flex-col gap-2">
                      <button
                        type="button"
                        onClick={() => toast.info("Coming soon!")}
                        className="flex items-center justify-center gap-2 h-10 w-full rounded-[12px] bg-white dark:bg-accent text-sm font-medium text-[#20263a] dark:text-primary cursor-pointer"
                        style={{ border: "1px solid #e5e5ec" }}
                      >
                        <RefreshCw className="size-4" />
                        Regenerate image
                      </button>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => toast.info("Coming soon!")}
                          className="flex-1 flex items-center justify-center gap-2 h-10 rounded-[12px] bg-white dark:bg-accent text-sm font-medium text-[#20263a] dark:text-primary cursor-pointer"
                          style={{ border: "1px solid #e5e5ec" }}
                        >
                          <Upload className="size-4" />
                          Upload
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            toast.info("Coming soon!");
                          }}
                          className="flex-1 flex items-center justify-center gap-2 h-10 rounded-[12px] bg-white dark:bg-accent text-sm font-medium text-[#fb2c36] cursor-pointer"
                          style={{ border: "1px solid #e5e5ec" }}
                        >
                          <Trash2 className="size-4" />
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Social media post preview card */
                  <div
                    className="flex-1 rounded-[14px] overflow-hidden flex flex-col"
                    style={{ border: "1px solid #e5e5ec" }}
                  >
                    {/* Post header */}
                    <div
                      className="flex items-center justify-between p-3.5"
                      style={{ borderBottom: "1px solid #e5e5ec" }}
                    >
                      <div className="flex items-center gap-2">
                        <div className="relative">
                          <Avatar className="h-8 w-8">
                            <AvatarImage
                              src={selectedBrand?.logoUrl ?? undefined}
                              alt={selectedBrand?.name || "Brand"}
                            />
                            <AvatarFallback className="text-[10px] font-medium">
                              {selectedBrand?.name?.charAt(0)?.toUpperCase() || "B"}
                            </AvatarFallback>
                          </Avatar>
                          <div className="absolute -bottom-0.5 -right-0.5 size-3 rounded-full bg-white flex items-center justify-center shadow-[0px_0.7px_1.4px_0px_rgba(0,0,0,0.05)]">
                            {(() => {
                              const PlatformBadge = PLATFORM_ICON_MAP[previewPlatform];
                              return PlatformBadge ? <PlatformBadge className="size-2" /> : null;
                            })()}
                          </div>
                        </div>
                        <div className="flex flex-col gap-1">
                          <span className="text-xs font-semibold text-[#20263a] dark:text-primary leading-none">
                            {selectedBrand?.name || "Brand"} Outlet
                          </span>
                          <span className="text-[10px] font-medium text-muted-foreground leading-none tracking-tight">
                            Just now
                          </span>
                        </div>
                      </div>
                      <DropdownMenu modal={false}>
                        <DropdownMenuTrigger asChild>
                          <button
                            type="button"
                            aria-label="Post options"
                            className="size-8 rounded-full bg-[#f3f4f6] dark:bg-muted flex items-center justify-center cursor-pointer"
                          >
                            <MoreVertical aria-hidden="true" className="size-3" />
                          </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                          align="end"
                          sideOffset={4}
                          className="rounded-xl border-border bg-background dark:bg-accent p-1.5 min-w-[120px]"
                        >
                          <DropdownMenuItem
                            onClick={() => setIsEditingMedia(true)}
                            className="rounded-lg px-3 py-2 cursor-pointer text-sm font-medium text-[#20263a] dark:text-primary gap-2"
                          >
                            <Pencil className="size-4" />
                            Edit
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>

                    {/* Caption preview */}
                    <div className="p-3" style={{ borderBottom: "1px solid #e5e5ec" }}>
                      <p className="text-xs font-medium text-[#4e566d] dark:text-muted-foreground leading-[1.4]">
                        {caption || "Your caption will appear here..."}
                      </p>
                    </div>

                    {/* Image preview */}
                    <div className="flex-1 relative min-h-[12rem] bg-muted">
                      {previewUrl ? (
                        <Image src={previewUrl} alt="Preview" fill className="object-cover" />
                      ) : (
                        <div className="flex items-center justify-center h-full">
                          <ImageIcon className="h-10 w-10 text-muted-foreground/30" />
                        </div>
                      )}
                    </div>

                    {/* Social actions */}
                    <div className="flex items-center gap-3 p-3.5">
                      <div className="flex-1 flex items-center justify-center">
                        <Heart className="size-7 text-muted-foreground" />
                      </div>
                      <div className="flex-1 flex items-center justify-center">
                        <MessageCircle className="size-4 text-muted-foreground" />
                      </div>
                      <div className="flex-1 flex items-center justify-center">
                        <Share2 className="size-4 text-muted-foreground" />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Center - Caption & Hashtags */}
            <div className="flex-1 min-w-0 flex flex-col gap-5 min-h-[16rem] lg:min-h-0 overflow-y-auto bg-white dark:bg-accent rounded-xl p-4">
              {/* Pill tabs - shown in edit mode */}
              {isEditingMedia && (
                <div
                  role="tablist"
                  aria-label="Edit sections"
                  className="flex items-center bg-[#f4f5f6] dark:bg-muted rounded-[99px] p-[4px]"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={editTab === "caption"}
                    aria-controls="gen-tab-panel-caption"
                    onClick={() => setEditTab("caption")}
                    className={cn(
                      "flex-1 rounded-[99px] px-4 py-2.5 text-sm transition-colors cursor-pointer",
                      editTab === "caption"
                        ? "bg-white dark:bg-background font-semibold text-[#20263a] dark:text-primary"
                        : "font-medium text-[#4e566d] dark:text-muted-foreground",
                    )}
                  >
                    Caption & Hashtag
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={editTab === "creative"}
                    aria-controls="gen-tab-panel-creative"
                    onClick={() => setEditTab("creative")}
                    className={cn(
                      "flex-1 rounded-[99px] px-4 py-2.5 text-sm transition-colors cursor-pointer",
                      editTab === "creative"
                        ? "bg-white dark:bg-background font-semibold text-[#20263a] dark:text-primary"
                        : "font-medium text-[#4e566d] dark:text-muted-foreground",
                    )}
                  >
                    Creative Direction
                  </button>
                </div>
              )}

              {/* Caption & Hashtag content */}
              {(!isEditingMedia || editTab === "caption") && (
                <>
                  {/* Caption */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label htmlFor="gen-caption" className="text-sm font-semibold text-[#252528] dark:text-primary">
                        Caption
                      </label>
                      <div className="flex items-center gap-2">
                        <label
                          htmlFor="gen-same-caption-switch"
                          className="text-xs font-medium text-[#4e566d] dark:text-muted-foreground tracking-tight"
                        >
                          Use same caption for every platform
                        </label>
                        <Switch
                          id="gen-same-caption-switch"
                          checked={sameCaptionForAll}
                          onCheckedChange={setSameCaptionForAll}
                        />
                      </div>
                    </div>
                    {isEditingMedia ? (
                      <div
                        className="min-h-[140px] rounded-[12px] p-3 text-[13px] font-medium leading-[1.3] text-[#20263a] dark:text-primary whitespace-pre-wrap"
                        style={{ border: "1px solid #e5e5ec" }}
                      >
                        {caption || "Your caption will appear here..."}
                      </div>
                    ) : (
                      <Textarea
                        id="gen-caption"
                        value={caption}
                        onChange={(e) => setCaption(e.target.value)}
                        className="min-h-[140px] rounded-xl border-[#e5e5ec] dark:border-border bg-white dark:bg-accent text-sm font-normal resize-none"
                      />
                    )}
                    <p className="text-xs font-medium text-muted-foreground">
                      {caption.length}/{CHARACTER_LIMIT} Characters Limit
                    </p>
                  </div>

                  {/* Hashtags */}
                  <div className="space-y-2.5">
                    <label
                      htmlFor="gen-hashtag-input"
                      className="text-sm font-semibold text-[#252528] dark:text-primary"
                    >
                      Hashtags
                    </label>
                    <div
                      className="flex flex-wrap items-center gap-2 rounded-[12px] p-3 bg-white dark:bg-accent"
                      style={{ border: "1px solid #e5e5ec" }}
                    >
                      {hashtags.map((hashtag) => (
                        <span
                          key={hashtag}
                          className="inline-flex items-center gap-1.5 px-1.5 py-1.5 rounded-md bg-[#f3f4f6] dark:bg-muted text-xs font-medium text-[#3b5ccc] dark:text-blue-400"
                        >
                          {hashtag}
                          <button
                            type="button"
                            onClick={() => handleRemoveHashtag(hashtag)}
                            aria-label={`Remove ${hashtag}`}
                            className="text-[#3b5ccc]/60 hover:text-[#3b5ccc] dark:text-blue-400/60 dark:hover:text-blue-400 cursor-pointer"
                          >
                            <X aria-hidden="true" className="size-2.5" />
                          </button>
                        </span>
                      ))}
                      <input
                        id="gen-hashtag-input"
                        value={hashtagInput}
                        onChange={(e) => setHashtagInput(e.target.value)}
                        onKeyDown={handleHashtagKeyDown}
                        placeholder="Add Hashtag..."
                        className="flex-1 min-w-[100px] text-[13px] font-medium text-foreground placeholder:text-[#828aa3] dark:placeholder:text-muted-foreground bg-transparent outline-none"
                      />
                    </div>
                  </div>

                  {/* Call to Action */}
                  <div className="space-y-2.5">
                    <label htmlFor="gen-cta" className="text-sm font-semibold text-[#252528] dark:text-primary">
                      Call to Action (optional)
                    </label>
                    {isEditingMedia ? (
                      <div
                        className="rounded-[12px] p-3 text-sm font-medium text-[#363d53] dark:text-primary"
                        style={{ border: "1px solid #e5e5ec" }}
                      >
                        {callToAction || "Learn More"}
                      </div>
                    ) : (
                      <Input
                        id="gen-cta"
                        value={callToAction}
                        onChange={(e) => setCallToAction(e.target.value)}
                        className="h-11 rounded-xl border-[#e5e5ec] dark:border-border bg-white dark:bg-accent text-sm font-normal"
                      />
                    )}
                  </div>
                </>
              )}

              {/* Creative Direction content */}
              {isEditingMedia && editTab === "creative" && (
                <div className="space-y-4">
                  {/* AI Confidence Score */}
                  <div className="flex items-center justify-between">
                    <span className="text-base font-semibold text-[#20263a] dark:text-primary">
                      AI Confidence Score
                    </span>
                    <span className="text-xs font-semibold text-red-500 bg-red-500/10 px-2 py-1 rounded-full">
                      {confidenceScore}/100
                    </span>
                  </div>

                  {/* Concept */}
                  <div className="space-y-2.5">
                    <span className="text-sm font-semibold text-[#252528] dark:text-primary">Concept</span>
                    <div
                      className="rounded-[12px] p-3 text-[13px] font-medium leading-[1.3] text-[#4e566d] dark:text-muted-foreground whitespace-pre-wrap"
                      style={{ border: "1px solid #e5e5ec" }}
                    >
                      {concept || "No concept generated yet."}
                    </div>
                  </div>

                  {/* Visual Plan */}
                  <div className="space-y-2.5">
                    <span className="text-sm font-semibold text-[#252528] dark:text-primary">Visual Plan</span>
                    <div
                      className="rounded-[12px] p-3 text-[13px] font-medium leading-[1.3] text-[#4e566d] dark:text-muted-foreground whitespace-pre-wrap"
                      style={{ border: "1px solid #e5e5ec" }}
                    >
                      {visualPlan || "No visual plan generated yet."}
                    </div>
                  </div>

                  {/* Production Guidance */}
                  <div className="space-y-2.5">
                    <span className="text-sm font-semibold text-[#252528] dark:text-primary">Production Guidance</span>
                    <div
                      className="rounded-[12px] p-3 text-[13px] font-medium leading-[1.3] text-[#4e566d] dark:text-muted-foreground whitespace-pre-wrap"
                      style={{ border: "1px solid #e5e5ec" }}
                    >
                      {productionGuidance || "No production guidance generated yet."}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Right - AI Assistant */}
            <div className="lg:w-[22rem] shrink-0">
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
                <div className="relative rounded-[14px] bg-white dark:bg-accent p-4 h-full flex flex-col gap-4 overflow-y-auto">
                  {/* Header */}
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2">
                      <AiIcon className="w-[1.375rem] h-5" />
                      <span className="text-sm font-semibold text-[#20263a] dark:text-primary">AI Assistant</span>
                    </div>
                    <p className="text-xs font-medium text-[#677087] dark:text-muted-foreground leading-[1.29]">
                      {isEditingMedia
                        ? "The more context you provide, the better AI can tailor content to your brand voice and audience preferences."
                        : "Use AI to enhance your content. Select an action below to improve your caption."}
                    </p>
                  </div>

                  {isEditingMedia ? (
                    /* Edit mode - Context form */
                    <div className="flex flex-col gap-4">
                      {/* Campaign Goal */}
                      <div className="space-y-2">
                        <label
                          htmlFor="gen-campaign-goal"
                          className="text-sm font-semibold text-[#363d53] dark:text-primary"
                        >
                          Campaign Goal
                        </label>
                        <Select value={campaignGoal} onValueChange={setCampaignGoal}>
                          <SelectTrigger
                            id="gen-campaign-goal"
                            style={{ border: "1px solid #e5e5ec" }}
                            className="w-full !h-11 rounded-[12px] text-xs font-medium"
                          >
                            <SelectValue placeholder="Select a goal" />
                          </SelectTrigger>
                          <SelectContent>
                            {CAMPAIGN_GOALS.map((goal) => {
                              const GoalIcon = goal.icon;
                              return (
                                <SelectItem key={goal.id} value={goal.id}>
                                  <div className="flex items-center gap-2.5">
                                    <GoalIcon className="size-4 text-red-400" />
                                    {goal.name}
                                  </div>
                                </SelectItem>
                              );
                            })}
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Product / Topic */}
                      <div className="space-y-2">
                        <label
                          htmlFor="gen-product-topic"
                          className="text-sm font-semibold text-[#363d53] dark:text-primary"
                        >
                          Product / Topic
                        </label>
                        <Textarea
                          id="gen-product-topic"
                          value={productTopic}
                          onChange={(e) => setProductTopic(e.target.value)}
                          placeholder="Describe the product, service or topic you want to promote..."
                          className="min-h-[76px] rounded-[12px] border-[#e5e5ec] dark:border-border bg-white dark:bg-accent text-xs font-medium placeholder:text-[#677087] dark:placeholder:text-muted-foreground resize-none"
                        />
                      </div>

                      {/* Target Audience */}
                      <div className="space-y-2">
                        <label
                          htmlFor="gen-target-audience"
                          className="text-sm font-semibold text-[#363d53] dark:text-primary"
                        >
                          Target Audience
                        </label>
                        <Textarea
                          id="gen-target-audience"
                          value={targetAudience}
                          onChange={(e) => setTargetAudience(e.target.value)}
                          placeholder="e.g., Young professionals aged 25-35, fitness enthusiasts..."
                          className="min-h-[76px] rounded-[12px] border-[#e5e5ec] dark:border-border bg-white dark:bg-accent text-xs font-medium placeholder:text-[#677087] dark:placeholder:text-muted-foreground resize-none"
                        />
                      </div>

                      {/* Tone */}
                      <div className="space-y-2">
                        <label htmlFor="gen-tone" className="text-sm font-semibold text-[#363d53] dark:text-primary">
                          Tone
                        </label>
                        <Select value={editTone} onValueChange={setEditTone}>
                          <SelectTrigger
                            id="gen-tone"
                            style={{ border: "1px solid #e5e5ec" }}
                            className="w-full !h-11 rounded-[12px] text-xs font-medium"
                          >
                            <SelectValue placeholder="Select a tone" />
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
                  ) : (
                    /* Default mode - AI Actions */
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
                                className="w-[var(--radix-dropdown-menu-trigger-width)] rounded-xl border-border bg-background dark:bg-accent p-1.5"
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
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-4 xl:px-6 py-4 border-t border-border shrink-0 bg-white dark:bg-accent rounded-b-2xl">
          <Button
            variant="outline"
            className="h-11 rounded-xl gap-2 bg-white dark:bg-accent border-border font-medium text-sm text-[#20263a] dark:text-primary cursor-pointer"
            onClick={() => toast.info("Coming soon!")}
          >
            <Save className="h-4 w-4" />
            Save
          </Button>
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              className="h-11 rounded-xl gap-2 bg-white dark:bg-accent border-border font-medium text-sm text-[#20263a] dark:text-primary cursor-pointer"
              onClick={() => toast.info("Coming soon!")}
            >
              <Send className="h-4 w-4" />
              Publish Now
            </Button>
            <Button
              className="h-11 rounded-xl gap-2 bg-gradient-to-r from-[#ff9494] to-[#ef4444] hover:from-[#ff8080] hover:to-[#dc2626] text-white font-medium text-sm cursor-pointer"
              onClick={() => toast.info("Coming soon!")}
            >
              <CalendarClock className="h-4 w-4" />
              Schedule Post
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
