"use client";

import { ArrowLeft, ArrowRight, Check, Eye, Heart, Megaphone, RefreshCw, ShoppingBag, Users, X } from "lucide-react";
import { useRouter } from "next/navigation";
import posthog from "posthog-js";
import { useEffect, useState } from "react";
import AiIcon from "@/assets/icons/ai-icon";
import FacebookColorfulIcon from "@/assets/logos/facebook-colorful";
import InstagramColorfulIcon from "@/assets/logos/instagram-colorful";
import TiktokColorfulIcon from "@/assets/logos/tiktok-colorful";
import TwitterColorfulIcon from "@/assets/logos/twitter-colorful";
import YoutubeColorfulIcon from "@/assets/logos/youtube-colorful";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useBrandContext } from "@/context/brand-context";
import { cn } from "@/lib/utils";
import type { GeneratedAiContent } from "../types";
import { AI_GENERATED_CONTENT_KEY } from "../types";

interface GenerateWithAiModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const TOTAL_STEPS = 4;

const PLATFORMS = [
  {
    id: "facebook",
    name: "Facebook",
    icon: FacebookColorfulIcon,
    enabled: true,
  },
  {
    id: "instagram",
    name: "Instagram",
    icon: InstagramColorfulIcon,
    enabled: true,
  },
  {
    id: "tiktok",
    name: "TikTok",
    icon: TiktokColorfulIcon,
    enabled: true,
  },
  {
    id: "youtube",
    name: "YouTube",
    icon: YoutubeColorfulIcon,
    enabled: false,
  },
  {
    id: "twitter",
    name: "X (Twitter)",
    icon: TwitterColorfulIcon,
    enabled: false,
  },
] as const;

const CONTENT_TYPES = [
  {
    id: "post",
    name: "Post",
    description: "Single image or text post",
  },
  {
    id: "reel",
    name: "Reel",
    description: "Short-form video content",
  },
  {
    id: "carousel",
    name: "Carousel",
    description: "Multiple images in a swipe format",
  },
  {
    id: "story",
    name: "Story",
    description: "24-hour temporary content",
  },
] as const;

const GOALS = [
  {
    id: "increase-engagement",
    name: "Increase Engagement",
    description: "Boost likes, comments, and shares",
    icon: Heart,
  },
  {
    id: "drive-sales",
    name: "Drive Sales",
    description: "Convert followers into customers",
    icon: ShoppingBag,
  },
  {
    id: "grow-followers",
    name: "Grow Followers",
    description: "Expand your audience reach",
    icon: Users,
  },
  {
    id: "promote-product",
    name: "Promote Product",
    description: "Highlight specific products or services",
    icon: Megaphone,
  },
  {
    id: "build-awareness",
    name: "Build Awareness",
    description: "Increase brand visibility and recognition",
    icon: Eye,
  },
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

type ContentType = (typeof CONTENT_TYPES)[number]["id"];
type GoalId = (typeof GOALS)[number]["id"];
type ResultTab = "caption" | "creative";

export function GenerateWithAiModal({ open, onOpenChange }: GenerateWithAiModalProps) {
  const router = useRouter();
  const { selectedBrand } = useBrandContext();
  const [step, setStep] = useState(1);

  // Step 1
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([]);
  const [selectedContentType, setSelectedContentType] = useState<ContentType | null>(null);

  // Step 2
  const [campaignName, setCampaignName] = useState("");
  const [selectedGoal, setSelectedGoal] = useState<GoalId | null>(null);

  // Step 3
  const [productTopic, setProductTopic] = useState("");
  const [targetAudience, setTargetAudience] = useState("");
  const [tone, setTone] = useState("");

  // Step 4 - AI results
  const [resultTab, setResultTab] = useState<ResultTab>("caption");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedResult, setGeneratedResult] = useState<{
    confidenceScore: number;
    caption: string;
    hashtags: string[];
    callToAction: string;
    concept: string;
    visualPlan: string;
    productionGuidance: string;
  } | null>(null);

  useEffect(() => {
    if (open) {
      setStep(1);
      setSelectedPlatforms([]);
      setSelectedContentType(null);
      setCampaignName("");
      setSelectedGoal(null);
      setProductTopic("");
      setTargetAudience("");
      setTone("");
      setResultTab("caption");
      setIsGenerating(false);
      setGeneratedResult(null);
    }
  }, [open]);

  const handlePlatformToggle = (platformId: string) => {
    setSelectedPlatforms((prev) =>
      prev.includes(platformId) ? prev.filter((p) => p !== platformId) : [...prev, platformId],
    );
  };

  const isStep1Valid = selectedPlatforms.length > 0 && selectedContentType;
  const isStep2Valid = selectedGoal !== null;
  const isStep3Valid = productTopic.trim().length > 0;

  const canContinue = step === 1 ? isStep1Valid : step === 2 ? isStep2Valid : isStep3Valid;

  const handleContinue = () => {
    if (!canContinue) return;
    if (step < TOTAL_STEPS) {
      setStep(step + 1);
      if (step === 3) {
        handleGenerate();
      }
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleGenerate = () => {
    posthog.capture("ai_content_generated", {
      platforms: selectedPlatforms,
      content_type: selectedContentType,
      goal: selectedGoal,
      has_campaign_name: !!campaignName,
      tone: tone || null,
    });
    setIsGenerating(true);
    // TODO: Replace with actual API call
    setTimeout(() => {
      setGeneratedResult({
        confidenceScore: 88,
        caption:
          "\u{1F4AC} We want to hear from YOU!\n\nWhat's the one thing that made you choose Fashion Forward?\nShare your story in the comments \u{1F447}\n\nEvery story matters. Every voice counts. Let's connect! \u{2728}",
        hashtags: ["#luxury", "#luxuryfashion", "#fashion", "#fashionstyle", "#womens", "#womensfashion"],
        callToAction: "Learn More \u{2728}",
        concept:
          "A compelling post that resonates with your target audience, designed to increase engagement. The content should feel authentic, engaging, and aligned with current social media trends.",
        visualPlan:
          "Create a visually striking post with a professional aesthetic. Use on-brand colors, clean typography, and high-quality imagery. Consider using motion or transitions to increase engagement.",
        productionGuidance:
          "Image Style Guidance:\n\u2022 Use bright, eye-catching colors\n\u2022 Feature product/subject in center\n\u2022 Include lifestyle context\n\u2022 Optimal ratio: 1:1 or 4:5",
      });
      setIsGenerating(false);
    }, 2000);
  };

  const handleRemoveHashtag = (hashtag: string) => {
    if (!generatedResult) return;
    setGeneratedResult({
      ...generatedResult,
      hashtags: generatedResult.hashtags.filter((h) => h !== hashtag),
    });
  };

  const handleUseContent = () => {
    if (!generatedResult || !selectedBrand) return;
    posthog.capture("ai_content_used", {
      platforms: selectedPlatforms,
      content_type: selectedContentType,
      goal: selectedGoal,
      confidence_score: generatedResult.confidenceScore,
      brand_id: selectedBrand.brandId,
    });

    const contentToStore: GeneratedAiContent = {
      caption: generatedResult.caption,
      hashtags: generatedResult.hashtags,
      callToAction: generatedResult.callToAction,
      concept: generatedResult.concept,
      visualPlan: generatedResult.visualPlan,
      productionGuidance: generatedResult.productionGuidance,
      confidenceScore: generatedResult.confidenceScore,
    };
    sessionStorage.setItem(AI_GENERATED_CONTENT_KEY, JSON.stringify(contentToStore));

    onOpenChange(false);

    const params = new URLSearchParams();
    if (selectedPlatforms.length > 0) params.set("platforms", selectedPlatforms.join(","));
    if (selectedContentType) params.set("contentType", selectedContentType);
    router.push(`/brands/${selectedBrand.brandId}/content-studio/generate?${params.toString()}`);
  };

  const enabledPlatforms = PLATFORMS.filter((p) => p.enabled);
  const disabledPlatforms = PLATFORMS.filter((p) => !p.enabled);

  const progressPercent = ((step - 1) / TOTAL_STEPS) * 100;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[520px] p-0 gap-0 bg-[#F6F6F6] dark:bg-card rounded-2xl border-none [&>button:last-child]:hidden">
        {/* Header */}
        <DialogHeader className="flex flex-row items-center justify-between px-5 pt-5 pb-4 border-b border-[#e5e5ec] dark:border-border space-y-0 relative">
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-2">
              <AiIcon className="w-5 h-5" />
              <DialogTitle className="text-xl font-semibold text-[#20263a] dark:text-primary">
                Generate with AI
              </DialogTitle>
            </div>
            <p className="text-sm font-medium text-[#677087] dark:text-muted-foreground">
              Step {step} of {TOTAL_STEPS}
            </p>
          </div>
          <button
            onClick={() => onOpenChange(false)}
            className="rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 cursor-pointer"
          >
            <X className="h-5 w-5" />
            <span className="sr-only">Close</span>
          </button>
          {/* Progress bar */}
          <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-transparent">
            <div
              className="h-full bg-primary transition-all duration-300 ease-in-out rounded-full"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </DialogHeader>

        {/* Step 1: Platform & Content Type */}
        {step === 1 && (
          <div className="px-5 pt-5 pb-8 space-y-5">
            <div className="space-y-3">
              <label className="text-sm font-semibold text-[#363d53] dark:text-primary">Select Platform</label>
              <div className="space-y-3">
                <div className="grid grid-cols-3 gap-3">
                  {enabledPlatforms.map((platform) => {
                    const isSelected = selectedPlatforms.includes(platform.id);
                    return (
                      <button
                        key={platform.id}
                        type="button"
                        onClick={() => handlePlatformToggle(platform.id)}
                        style={{
                          border: isSelected ? "1px solid var(--color-primary)" : "1px solid #e5e5ec",
                        }}
                        className={cn(
                          "flex items-center justify-between p-3 rounded-[10px] transition-colors cursor-pointer",
                          isSelected ? "bg-primary/5" : "hover:bg-muted/50",
                        )}
                      >
                        <div className="flex items-center gap-1.5">
                          <platform.icon className="w-[18px] h-[18px]" />
                          <span className="text-sm font-medium text-[#363d53] dark:text-primary">{platform.name}</span>
                        </div>
                        <Checkbox
                          checked={isSelected}
                          onCheckedChange={() => handlePlatformToggle(platform.id)}
                          className="pointer-events-none"
                        />
                      </button>
                    );
                  })}
                </div>
                <div className="flex gap-3">
                  {disabledPlatforms.map((platform) => (
                    <div
                      key={platform.id}
                      style={{ border: "1px solid #e5e5ec" }}
                      className="flex items-center justify-between p-3 rounded-[10px] opacity-50 cursor-not-allowed relative w-[168px]"
                    >
                      <div className="flex items-center gap-1.5">
                        <platform.icon className="w-[18px] h-[18px]" />
                        <span className="text-sm font-medium text-[#363d53] dark:text-primary">{platform.name}</span>
                      </div>
                      <Checkbox disabled checked={false} />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-sm font-semibold text-[#363d53] dark:text-primary">Select Content Type</label>
              <div className="grid grid-cols-2 gap-3">
                {CONTENT_TYPES.map((type) => {
                  const isSelected = selectedContentType === type.id;
                  return (
                    <button
                      key={type.id}
                      type="button"
                      onClick={() => setSelectedContentType(type.id)}
                      style={{
                        border: isSelected ? "1px solid var(--color-primary)" : "1px solid #e5e5ec",
                      }}
                      className={cn(
                        "flex flex-col gap-0.5 p-3 rounded-xl transition-colors text-left cursor-pointer",
                        isSelected ? "bg-primary/5" : "hover:bg-muted/50",
                      )}
                    >
                      <span className="text-sm font-semibold text-[#20263a] dark:text-primary">{type.name}</span>
                      <span className="text-xs font-medium text-[#677087] dark:text-muted-foreground">
                        {type.description}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Campaign Name & Goal */}
        {step === 2 && (
          <div className="px-5 pt-5 pb-8 space-y-5">
            <div className="space-y-3">
              <label className="text-sm font-semibold text-[#363d53] dark:text-primary">Campaign Name (Optional)</label>
              <Input
                value={campaignName}
                onChange={(e) => setCampaignName(e.target.value)}
                placeholder="e. g., Summer sale 2026, Product Launch..."
                className="h-11 rounded-xl border-[#e5e5ec] dark:border-border text-sm font-medium placeholder:text-[#677087] dark:placeholder:text-muted-foreground"
              />
            </div>

            <div className="space-y-3">
              <label className="text-sm font-semibold text-[#363d53] dark:text-primary">Select Your Goal</label>
              <div className="flex flex-col gap-3">
                {GOALS.map((goal) => {
                  const isSelected = selectedGoal === goal.id;
                  const Icon = goal.icon;
                  return (
                    <button
                      key={goal.id}
                      type="button"
                      onClick={() => setSelectedGoal(goal.id)}
                      style={{
                        border: isSelected ? "1px solid var(--color-primary)" : "1px solid #e5e5ec",
                      }}
                      className={cn(
                        "flex items-center justify-between p-3.5 rounded-xl transition-colors cursor-pointer",
                        isSelected ? "bg-primary/5" : "hover:bg-muted/50",
                      )}
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="flex items-center justify-center size-[34px] rounded bg-red-50 dark:bg-red-500/10">
                          <Icon className="w-5 h-5 text-red-400" />
                        </div>
                        <div className="flex flex-col gap-0.5 text-left">
                          <span className="text-sm font-semibold text-[#20263a] dark:text-primary">{goal.name}</span>
                          <span className="text-xs font-medium text-[#677087] dark:text-muted-foreground">
                            {goal.description}
                          </span>
                        </div>
                      </div>
                      <div
                        className={cn(
                          "size-5 rounded-full border-2 transition-colors flex items-center justify-center shrink-0",
                          isSelected ? "border-primary" : "border-[#bebec8] dark:border-muted-foreground/40",
                        )}
                      >
                        {isSelected && <div className="size-2.5 rounded-full bg-primary" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Add Context */}
        {step === 3 && (
          <div className="px-5 pt-5 pb-8 space-y-5">
            <div className="space-y-1.5">
              <h3 className="text-lg font-semibold text-[#363d53] dark:text-primary">Add Context</h3>
              <p className="text-sm font-medium text-[#677087] dark:text-muted-foreground">
                Help AI to understand your content better
              </p>
            </div>

            <div className="space-y-4">
              <div className="space-y-3">
                <label className="text-sm font-semibold text-[#363d53] dark:text-primary">Product / Topic</label>
                <Textarea
                  value={productTopic}
                  onChange={(e) => setProductTopic(e.target.value)}
                  placeholder="Describe the product, service or topic you want to promote..."
                  className="min-h-24 rounded-xl border-[#e5e5ec] dark:border-border text-sm font-medium placeholder:text-[#677087] dark:placeholder:text-muted-foreground resize-none"
                />
              </div>

              <div className="space-y-3">
                <label className="text-sm font-semibold text-[#363d53] dark:text-primary">Target Audience</label>
                <Textarea
                  value={targetAudience}
                  onChange={(e) => setTargetAudience(e.target.value)}
                  placeholder="e.g., Young professionals aged 25-35, fitness enthusiasts..."
                  className="min-h-24 rounded-xl border-[#e5e5ec] dark:border-border text-sm font-medium placeholder:text-[#677087] dark:placeholder:text-muted-foreground resize-none"
                />
              </div>

              <div className="space-y-3">
                <label className="text-sm font-semibold text-[#363d53] dark:text-primary">Tone</label>
                <Select value={tone} onValueChange={setTone}>
                  <SelectTrigger
                    style={{ border: "1px solid #e5e5ec" }}
                    className="w-full h-11! rounded-[12px] text-sm font-medium cursor-pointer"
                  >
                    <SelectValue placeholder="Select a tone" />
                  </SelectTrigger>
                  <SelectContent>
                    {TONE_OPTIONS.map((t) => (
                      <SelectItem key={t} value={t.toLowerCase()} className="cursor-pointer">
                        {t}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        )}

        {/* Step 4: AI Results */}
        {step === 4 && (
          <div className="px-5 pt-5 pb-8 space-y-4 max-h-[calc(80vh-160px)] overflow-y-auto">
            {isGenerating ? (
              <div className="flex flex-col items-center justify-center py-16 gap-4">
                <div className="size-10 border-3 border-primary border-t-transparent rounded-full animate-spin" />
                <p className="text-sm font-medium text-[#677087] dark:text-muted-foreground">
                  Generating content with AI...
                </p>
              </div>
            ) : generatedResult ? (
              <>
                {/* AI Confidence Score */}
                <div className="flex items-center justify-between">
                  <span className="text-base font-semibold text-[#363d53] dark:text-primary">AI Confidence Score</span>
                  <span className="text-xs font-semibold text-red-500 bg-red-500/10 px-2 py-1 rounded-full">
                    {generatedResult.confidenceScore}/100
                  </span>
                </div>

                {/* Tab navigation */}
                <div className="flex items-center bg-[#ededef] dark:bg-muted rounded-[99px] p-1">
                  <button
                    onClick={() => setResultTab("caption")}
                    className={cn(
                      "flex-1 rounded-[99px] px-4 py-2.5 text-sm transition-colors cursor-pointer",
                      resultTab === "caption"
                        ? "bg-white dark:bg-background font-semibold text-[#20263a] dark:text-primary"
                        : "font-medium text-[#4e566d] dark:text-muted-foreground",
                    )}
                  >
                    Caption & Hashtag
                  </button>
                  <button
                    onClick={() => setResultTab("creative")}
                    className={cn(
                      "flex-1 rounded-[99px] px-4 py-2.5 text-sm transition-colors cursor-pointer",
                      resultTab === "creative"
                        ? "bg-white dark:bg-background font-semibold text-[#20263a] dark:text-primary"
                        : "font-medium text-[#4e566d] dark:text-muted-foreground",
                    )}
                  >
                    Creative Direction
                  </button>
                </div>

                {/* Caption & Hashtag Tab */}
                {resultTab === "caption" && (
                  <div className="space-y-4">
                    <div className="space-y-2.5">
                      <label className="text-sm font-semibold text-[#252528] dark:text-primary">Caption</label>
                      <div className="border border-[#e5e5ec] dark:border-border rounded-xl p-3">
                        <p className="text-[13px] font-medium leading-[1.3] text-[#20263a] dark:text-primary whitespace-pre-wrap">
                          {generatedResult.caption}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      <label className="text-sm font-semibold text-[#252528] dark:text-primary">Hashtags</label>
                      <div className="flex flex-wrap gap-2.5">
                        {generatedResult.hashtags.map((hashtag) => (
                          <span
                            key={hashtag}
                            className="inline-flex items-center gap-1.5 px-1.5 py-1.5 rounded-md bg-[#f3f4f6] dark:bg-muted text-sm font-medium text-[#3b5ccc] dark:text-blue-400"
                          >
                            {hashtag}
                            <button
                              onClick={() => handleRemoveHashtag(hashtag)}
                              className="text-[#3b5ccc]/60 hover:text-[#3b5ccc] dark:text-blue-400/60 dark:hover:text-blue-400 cursor-pointer"
                            >
                              <X className="size-2.5" />
                            </button>
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      <label className="text-sm font-semibold text-[#252528] dark:text-primary">Call to Action</label>
                      <div className="border border-[#e5e5ec] dark:border-border rounded-xl p-3">
                        <p className="text-sm font-medium text-[#363d53] dark:text-primary">
                          {generatedResult.callToAction}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Creative Direction Tab */}
                {resultTab === "creative" && (
                  <div className="space-y-4">
                    <div className="space-y-2.5">
                      <label className="text-sm font-semibold text-[#252528] dark:text-primary">Concept</label>
                      <div className="border border-[#e5e5ec] dark:border-border rounded-xl p-3">
                        <p className="text-[13px] font-medium leading-[1.3] text-[#4e566d] dark:text-muted-foreground whitespace-pre-wrap">
                          {generatedResult.concept}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      <label className="text-sm font-semibold text-[#252528] dark:text-primary">Visual Plan</label>
                      <div className="border border-[#e5e5ec] dark:border-border rounded-xl p-3">
                        <p className="text-[13px] font-medium leading-[1.3] text-[#4e566d] dark:text-muted-foreground whitespace-pre-wrap">
                          {generatedResult.visualPlan}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      <label className="text-sm font-semibold text-[#252528] dark:text-primary">
                        Production Guidance
                      </label>
                      <div className="border border-[#e5e5ec] dark:border-border rounded-xl p-3">
                        <p className="text-[13px] font-medium leading-[1.3] text-[#4e566d] dark:text-muted-foreground whitespace-pre-wrap">
                          {generatedResult.productionGuidance}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </>
            ) : null}
          </div>
        )}

        {/* Footer */}
        <DialogFooter className="flex flex-row gap-3 px-5 py-5 sm:justify-stretch">
          {step === 1 && (
            <>
              <Button
                variant="outline"
                onClick={() => onOpenChange(false)}
                className="flex-1 h-11 rounded-xl border-[#e5e5ec] dark:border-border font-semibold text-sm text-[#20263a] dark:text-primary cursor-pointer"
              >
                Cancel
              </Button>
              <Button
                disabled={!canContinue}
                onClick={handleContinue}
                className="flex-1 h-11 rounded-xl bg-linear-to-r from-[#ff9494] to-[#ef4444] hover:from-[#ff8080] hover:to-[#dc2626] text-white font-semibold text-sm disabled:opacity-50 cursor-pointer"
              >
                Continue
                <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </>
          )}

          {step === 2 && (
            <>
              <Button
                variant="outline"
                onClick={handleBack}
                className="flex-1 h-11 rounded-xl border-[#e5e5ec] dark:border-border font-semibold text-sm text-[#20263a] dark:text-primary cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 mr-1" />
                Back
              </Button>
              <Button
                disabled={!canContinue}
                onClick={handleContinue}
                className="flex-1 h-11 rounded-xl bg-linear-to-r from-[#ff9494] to-[#ef4444] hover:from-[#ff8080] hover:to-[#dc2626] text-white font-semibold text-sm disabled:opacity-50 cursor-pointer"
              >
                Continue
                <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </>
          )}

          {step === 3 && (
            <>
              <Button
                variant="outline"
                size="icon"
                onClick={handleBack}
                className="size-11 rounded-xl border-[#e5e5ec] dark:border-border shrink-0 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </Button>
              <Button
                disabled={!canContinue}
                onClick={handleContinue}
                className="flex-1 h-11 rounded-xl bg-linear-to-r from-[#ff9494] to-[#ef4444] hover:from-[#ff8080] hover:to-[#dc2626] text-white font-semibold text-sm disabled:opacity-50 cursor-pointer"
              >
                <AiIcon className="w-4 h-4 mr-1 [&_stop]:stop-color-white [&_circle]:fill-white/40 [&_path:first-child]:fill-white/40" />
                Generate with AI
              </Button>
            </>
          )}

          {step === 4 && (
            <>
              <Button
                variant="outline"
                onClick={handleGenerate}
                disabled={isGenerating}
                className="flex-1 h-11 rounded-xl border-[#e5e5ec] dark:border-border font-semibold text-sm text-[#20263a] dark:text-primary cursor-pointer"
              >
                <RefreshCw className={cn("w-4 h-4 mr-1", isGenerating && "animate-spin")} />
                Regenerate
              </Button>
              <Button
                disabled={!generatedResult || isGenerating}
                onClick={handleUseContent}
                className="flex-1 h-11 rounded-xl bg-linear-to-r from-[#ff9494] to-[#ef4444] hover:from-[#ff8080] hover:to-[#dc2626] text-white font-semibold text-sm disabled:opacity-50 cursor-pointer"
              >
                <Check className="w-4 h-4 mr-1" />
                Use This Content
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
