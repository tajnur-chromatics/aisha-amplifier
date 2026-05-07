"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { useConnectedPages } from "@/features/social-connections/facebook/hooks/use-connected-pages";
import {
  useCustomPromptsByPageToken,
  useCreateCustomPrompts,
  useUpdateCustomPrompts,
} from "@/features/social/custom-prompts/hooks/use-custom-prompts";
import type {
  BrandPersonality,
  CTAType,
  CTAStyle,
  PostLength,
  HashtagPlacement,
  HashtagMix,
  EmojiFrequency,
  HookType,
} from "@/features/social/custom-prompts/types";
import { ArrowRight, Wand2, Loader2, Hash, MessageSquare } from "lucide-react";
import { useState, useEffect } from "react";
import { TagInputWithBlur as TagInput, Tag } from "@/components/common/tag-input-with-blur";
import { formTagInputStyles } from "@/components/common/styles/tag-input";

interface CustomizePromptsProps {
  onNext?: () => void;
}

const BRAND_PERSONALITIES: BrandPersonality[] = [
  "Innovative",
  "Trustworthy",
  "Fun",
  "Expert",
  "Empathetic",
  "Bold",
  "Authentic",
  "Luxury",
];

const CTA_TYPES: CTAType[] = [
  "VisitWebsite",
  "ShopNow",
  "LearnMore",
  "SignUp",
  "CommentBelow",
  "ShareWithFriends",
  "DMUs",
  "BookNow",
];

const CTA_STYLES: CTAStyle[] = ["Direct", "Soft", "Question", "Urgency"];

const POST_LENGTHS: PostLength[] = ["Short", "Medium", "Long"];

const HASHTAG_PLACEMENTS: HashtagPlacement[] = [
  "EndOfPost",
  "WithinPost",
  "Comments",
];

const HASHTAG_MIXES: HashtagMix[] = ["Branded", "Trending", "Niche", "Location"];

const EMOJI_FREQUENCIES: EmojiFrequency[] = [
  "None",
  "Minimal",
  "Moderate",
  "Heavy",
];

const HOOK_TYPES: HookType[] = [
  "Question",
  "Statistic",
  "Story",
  "Controversial",
  "Relatable",
  "Educational",
];

export default function CustomizePrompts({ onNext }: CustomizePromptsProps) {
  const connectedPages = useConnectedPages();
  const firstPageToken = connectedPages.data?.[0]?.userPageTokenId;

  const promptsData = useCustomPromptsByPageToken(firstPageToken || 0);
  const createMutation = useCreateCustomPrompts();
  const updateMutation = useUpdateCustomPrompts();

  // Form state
  const [brandPersonalities, setBrandPersonalities] = useState<BrandPersonality[]>([]);
  const [formalityLevel, setFormalityLevel] = useState([50]);
  const [technicalLevel, setTechnicalLevel] = useState([50]);
  const [narrativeLevel, setNarrativeLevel] = useState([50]);
  const [wordsToUse, setWordsToUse] = useState<Tag[]>([]);
  const [wordsToAvoid, setWordsToAvoid] = useState<Tag[]>([]);
  const [coreThemes, setCoreThemes] = useState<Tag[]>([]);
  const [ctaTypes, setCtaTypes] = useState<CTAType[]>(["LearnMore"]);
  const [ctaStyle, setCtaStyle] = useState<CTAStyle>("Direct");
  const [postLength, setPostLength] = useState<PostLength>("Medium");
  const [hashtagPlacement, setHashtagPlacement] = useState<HashtagPlacement>("EndOfPost");
  const [hashtagMixes, setHashtagMixes] = useState<HashtagMix[]>(["Branded"]);
  const [minHashtags, setMinHashtags] = useState([3]);
  const [maxHashtags, setMaxHashtags] = useState([10]);
  const [emojiFrequency, setEmojiFrequency] = useState<EmojiFrequency>("Moderate");
  const [hookTypes, setHookTypes] = useState<HookType[]>(["Question"]);
  const [mustInclude, setMustInclude] = useState<Tag[]>([]);
  const [neverInclude, setNeverInclude] = useState<Tag[]>([]);
  const [activeTagIndex, setActiveTagIndex] = useState<number | null>(null);

  const [isSaving, setIsSaving] = useState(false);

  // Load existing data
  useEffect(() => {
    if (promptsData.data) {
      const data = promptsData.data;
      setBrandPersonalities(data.brandPersonalities || []);
      setFormalityLevel([data.communicationStyle?.formalityLevel || 50]);
      setTechnicalLevel([data.communicationStyle?.technicalLevel || 50]);
      setNarrativeLevel([data.communicationStyle?.narrativeLevel || 50]);
      setWordsToUse(
        data.wordsToUse?.map((text, i) => ({ id: `use-${i}`, text })) || []
      );
      setWordsToAvoid(
        data.wordsToAvoid?.map((text, i) => ({ id: `avoid-${i}`, text })) || []
      );
      setCoreThemes(
        data.coreThemes?.map((text, i) => ({ id: `theme-${i}`, text })) || []
      );
      setCtaTypes(data.ctaConfiguration?.primaryCTATypes || ["LearnMore"]);
      setCtaStyle(data.ctaConfiguration?.ctaStyle || "Direct");
      setPostLength(data.postStructure?.preferredLength || "Medium");
      setHashtagPlacement(data.hashtagStrategy?.placement || "EndOfPost");
      setHashtagMixes(data.hashtagStrategy?.hashtagMix || ["Branded"]);
      setMinHashtags([data.hashtagStrategy?.minCount || 3]);
      setMaxHashtags([data.hashtagStrategy?.maxCount || 10]);
      setEmojiFrequency(data.postStructure?.emojiFrequency || "Moderate");
      setHookTypes(data.postStructure?.hookTypes || ["Question"]);
      setMustInclude(
        data.mustIncludeElements?.map((text, i) => ({ id: `must-${i}`, text })) || []
      );
      setNeverInclude(
        data.neverIncludeElements?.map((text, i) => ({ id: `never-${i}`, text })) || []
      );
    }
  }, [promptsData.data]);

  const toggleBrandPersonality = (personality: BrandPersonality) => {
    setBrandPersonalities((prev) =>
      prev.includes(personality)
        ? prev.filter((p) => p !== personality)
        : prev.length < 5
        ? [...prev, personality]
        : prev
    );
  };

  const toggleCTAType = (type: CTAType) => {
    setCtaTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    );
  };

  const toggleHashtagMix = (mix: HashtagMix) => {
    setHashtagMixes((prev) =>
      prev.includes(mix) ? prev.filter((m) => m !== mix) : [...prev, mix]
    );
  };

  const toggleHookType = (type: HookType) => {
    setHookTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    );
  };

  const handleSave = async () => {
    if (!firstPageToken) return;

    setIsSaving(true);

    const payload = {
      userPageTokenId: firstPageToken,
      brandPersonalities,
      communicationStyle: {
        formalityLevel: formalityLevel[0],
        technicalLevel: technicalLevel[0],
        narrativeLevel: narrativeLevel[0],
      },
      wordsToUse: wordsToUse.map((t) => t.text),
      wordsToAvoid: wordsToAvoid.map((t) => t.text),
      brandVoiceDescription: "",
      contentTemplates: [],
      ctaConfiguration: {
        primaryCTATypes: ctaTypes,
        ctaStyle,
        customCTAs: [],
      },
      coreThemes: coreThemes.map((t) => t.text),
      seasonalThemes: [],
      avoidTopics: [],
      postStructure: {
        preferredLength: postLength,
        hookTypes,
        emojiFrequency,
        emojiStyle: "Professional" as const,
      },
      hashtagStrategy: {
        minCount: minHashtags[0],
        maxCount: maxHashtags[0],
        hashtagMix: hashtagMixes,
        placement: hashtagPlacement,
        alwaysInclude: [],
      },
      mustIncludeElements: mustInclude.map((t) => t.text),
      neverIncludeElements: neverInclude.map((t) => t.text),
      isActive: true,
    };

    try {
      if (promptsData.data?.customPromptsId) {
        await updateMutation.mutateAsync({
          ...payload,
          customPromptsId: promptsData.data.customPromptsId,
        });
      } else {
        await createMutation.mutateAsync(payload);
      }

      if (onNext) {
        onNext();
      }
    } catch (error) {
      console.error("Failed to save prompts:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const isLoading = promptsData.isLoading || connectedPages.isLoading;
  const canSave = brandPersonalities.length > 0 && coreThemes.length > 0;

  if (isLoading) {
    return (
      <Card className="w-full max-w-3xl mx-auto overflow-hidden border-0 shadow-xl">
        <div className="p-4 sm:p-6 md:p-12">
          <div className="flex flex-col items-center justify-center space-y-4 sm:space-y-6">
            <Loader2 className="h-8 w-8 sm:h-10 sm:w-10 animate-spin text-primary" />
            <p className="text-sm sm:text-base text-muted-foreground">
              Loading...
            </p>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-3xl mx-auto overflow-hidden border-0 shadow-xl">
      <div className="bg-gradient-to-br from-slate-50 via-white to-slate-50 dark:from-gray-900 dark:via-gray-950 dark:to-gray-900">
        {/* Header */}
        <div className="px-4 sm:px-6 md:px-12 pt-6 sm:pt-8 md:pt-12 pb-4 sm:pb-6 md:pb-8">
          <div className="text-center space-y-3 sm:space-y-4 max-w-xl mx-auto">
            <div className="flex justify-center mb-4 sm:mb-6">
              <div className="bg-gradient-to-br from-pink-50 to-purple-50 dark:from-pink-950/30 dark:to-purple-950/30 p-3 sm:p-4 rounded-2xl">
                <Wand2 className="w-8 h-8 sm:w-10 sm:h-10 text-purple-600 dark:text-purple-400" />
              </div>
            </div>
            <h2 className="text-xl sm:text-2xl md:text-3xl font-bold tracking-tight">
              Customize AI Prompts
            </h2>
            <p className="text-sm sm:text-base md:text-lg text-muted-foreground leading-relaxed">
              Define your brand voice, content preferences, and posting style to
              personalize AI-generated content.
            </p>
          </div>
        </div>

        {/* Form Content */}
        <div className="px-4 sm:px-6 md:px-12 pb-6 sm:pb-8 md:pb-10 space-y-4 sm:space-y-6 max-h-[60vh] overflow-y-auto">
          {/* Brand Personalities */}
          <div className="space-y-3">
            <Label className="text-sm sm:text-base">
              Brand Personality (Max 5) <span className="text-destructive">*</span>
            </Label>
            <div className="flex flex-wrap gap-2">
              {BRAND_PERSONALITIES.map((personality) => (
                <Badge
                  key={personality}
                  variant={
                    brandPersonalities.includes(personality)
                      ? "default"
                      : "outline"
                  }
                  className="cursor-pointer text-xs sm:text-sm px-2 sm:px-3 py-1"
                  onClick={() => toggleBrandPersonality(personality)}
                >
                  {personality}
                </Badge>
              ))}
            </div>
            <p className="text-xs text-muted-foreground">
              Selected: {brandPersonalities.length}/5
            </p>
          </div>

          {/* Communication Style Sliders */}
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between">
                <Label className="text-xs sm:text-sm">Formality Level</Label>
                <span className="text-xs text-muted-foreground">
                  {formalityLevel[0]}
                </span>
              </div>
              <Slider
                value={formalityLevel}
                onValueChange={setFormalityLevel}
                max={100}
                step={1}
                className="w-full"
              />
              <div className="flex justify-between text-[10px] sm:text-xs text-muted-foreground">
                <span>Informal</span>
                <span>Formal</span>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between">
                <Label className="text-xs sm:text-sm">Technical Level</Label>
                <span className="text-xs text-muted-foreground">
                  {technicalLevel[0]}
                </span>
              </div>
              <Slider
                value={technicalLevel}
                onValueChange={setTechnicalLevel}
                max={100}
                step={1}
                className="w-full"
              />
              <div className="flex justify-between text-[10px] sm:text-xs text-muted-foreground">
                <span>Simple</span>
                <span>Technical</span>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between">
                <Label className="text-xs sm:text-sm">Narrative Style</Label>
                <span className="text-xs text-muted-foreground">
                  {narrativeLevel[0]}
                </span>
              </div>
              <Slider
                value={narrativeLevel}
                onValueChange={setNarrativeLevel}
                max={100}
                step={1}
                className="w-full"
              />
              <div className="flex justify-between text-[10px] sm:text-xs text-muted-foreground">
                <span>Direct</span>
                <span>Story-driven</span>
              </div>
            </div>
          </div>

          {/* Words to Use */}
          <div className="space-y-3">
            <Label className="text-sm sm:text-base">Words to Use</Label>
            <TagInput
              tags={wordsToUse}
              setTags={(tags) => setWordsToUse(tags as Tag[])}
              placeholder="Add brand-specific words..."
              styleClasses={formTagInputStyles}
              activeTagIndex={activeTagIndex}
              setActiveTagIndex={setActiveTagIndex}
              inlineTags={false}
              inputFieldPosition="top"
            />
          </div>

          {/* Words to Avoid */}
          <div className="space-y-3">
            <Label className="text-sm sm:text-base">Words to Avoid</Label>
            <TagInput
              tags={wordsToAvoid}
              setTags={(tags) => setWordsToAvoid(tags as Tag[])}
              placeholder="Add words to avoid..."
              styleClasses={formTagInputStyles}
              activeTagIndex={activeTagIndex}
              setActiveTagIndex={setActiveTagIndex}
              inlineTags={false}
              inputFieldPosition="top"
            />
          </div>

          {/* Core Themes */}
          <div className="space-y-3">
            <Label className="text-sm sm:text-base">
              Core Themes <span className="text-destructive">*</span>
            </Label>
            <TagInput
              tags={coreThemes}
              setTags={(tags) => setCoreThemes(tags as Tag[])}
              placeholder="Add content themes..."
              styleClasses={formTagInputStyles}
              activeTagIndex={activeTagIndex}
              setActiveTagIndex={setActiveTagIndex}
              inlineTags={false}
              inputFieldPosition="top"
            />
          </div>

          {/* CTA Types */}
          <div className="space-y-3">
            <Label className="text-sm sm:text-base">Call-to-Action Types</Label>
            <div className="flex flex-wrap gap-2">
              {CTA_TYPES.map((type) => (
                <Badge
                  key={type}
                  variant={ctaTypes.includes(type) ? "default" : "outline"}
                  className="cursor-pointer text-xs sm:text-sm px-2 sm:px-3 py-1"
                  onClick={() => toggleCTAType(type)}
                >
                  {type}
                </Badge>
              ))}
            </div>
          </div>

          {/* CTA Style */}
          <div className="space-y-3">
            <Label className="text-sm sm:text-base">CTA Style</Label>
            <div className="flex flex-wrap gap-2">
              {CTA_STYLES.map((style) => (
                <Badge
                  key={style}
                  variant={ctaStyle === style ? "default" : "outline"}
                  className="cursor-pointer text-xs sm:text-sm px-2 sm:px-3 py-1"
                  onClick={() => setCtaStyle(style)}
                >
                  {style}
                </Badge>
              ))}
            </div>
          </div>

          {/* Post Length */}
          <div className="space-y-3">
            <Label className="text-sm sm:text-base">Preferred Post Length</Label>
            <div className="flex flex-wrap gap-2">
              {POST_LENGTHS.map((length) => (
                <Badge
                  key={length}
                  variant={postLength === length ? "default" : "outline"}
                  className="cursor-pointer text-xs sm:text-sm px-2 sm:px-3 py-1"
                  onClick={() => setPostLength(length)}
                >
                  {length}
                </Badge>
              ))}
            </div>
          </div>

          {/* Hook Types */}
          <div className="space-y-3">
            <Label className="text-sm sm:text-base">Hook Types</Label>
            <div className="flex flex-wrap gap-2">
              {HOOK_TYPES.map((type) => (
                <Badge
                  key={type}
                  variant={hookTypes.includes(type) ? "default" : "outline"}
                  className="cursor-pointer text-xs sm:text-sm px-2 sm:px-3 py-1"
                  onClick={() => toggleHookType(type)}
                >
                  {type}
                </Badge>
              ))}
            </div>
          </div>

          {/* Hashtag Strategy */}
          <div className="space-y-4">
            <Label className="text-sm sm:text-base flex items-center gap-2">
              <Hash className="h-4 w-4" />
              Hashtag Strategy
            </Label>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-xs">Min Count: {minHashtags[0]}</Label>
                <Slider
                  value={minHashtags}
                  onValueChange={setMinHashtags}
                  max={30}
                  step={1}
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs">Max Count: {maxHashtags[0]}</Label>
                <Slider
                  value={maxHashtags}
                  onValueChange={setMaxHashtags}
                  max={30}
                  step={1}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-xs">Hashtag Mix</Label>
              <div className="flex flex-wrap gap-2">
                {HASHTAG_MIXES.map((mix) => (
                  <Badge
                    key={mix}
                    variant={hashtagMixes.includes(mix) ? "default" : "outline"}
                    className="cursor-pointer text-xs px-2 py-1"
                    onClick={() => toggleHashtagMix(mix)}
                  >
                    {mix}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-xs">Placement</Label>
              <div className="flex flex-wrap gap-2">
                {HASHTAG_PLACEMENTS.map((placement) => (
                  <Badge
                    key={placement}
                    variant={hashtagPlacement === placement ? "default" : "outline"}
                    className="cursor-pointer text-xs px-2 py-1"
                    onClick={() => setHashtagPlacement(placement)}
                  >
                    {placement.replace(/([A-Z])/g, " $1").trim()}
                  </Badge>
                ))}
              </div>
            </div>
          </div>

          {/* Emoji Frequency */}
          <div className="space-y-3">
            <Label className="text-sm sm:text-base">Emoji Usage</Label>
            <div className="flex flex-wrap gap-2">
              {EMOJI_FREQUENCIES.map((freq) => (
                <Badge
                  key={freq}
                  variant={emojiFrequency === freq ? "default" : "outline"}
                  className="cursor-pointer text-xs sm:text-sm px-2 sm:px-3 py-1"
                  onClick={() => setEmojiFrequency(freq)}
                >
                  {freq}
                </Badge>
              ))}
            </div>
          </div>

          {/* Info Box */}
          <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-950/20 dark:to-pink-950/20 border border-purple-200 dark:border-purple-800/30 rounded-xl p-3 sm:p-4">
            <div className="flex gap-2 sm:gap-3">
              <Wand2 className="h-4 w-4 sm:h-5 sm:w-5 text-purple-600 dark:text-purple-400 flex-shrink-0 mt-0.5" />
              <div className="text-xs sm:text-sm">
                <p className="text-purple-800 dark:text-purple-200 font-medium mb-1">
                  Prompt Customization
                </p>
                <p className="text-purple-700 dark:text-purple-300">
                  These settings help AI maintain your brand voice and create
                  content that matches your style preferences.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-gray-50 dark:bg-gray-900/50 px-4 sm:px-6 md:px-12 py-4 sm:py-6 border-t border-gray-100 dark:border-gray-800">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-0">
            <p className="text-[10px] sm:text-xs text-muted-foreground text-center sm:text-left">
              Customize AI behavior to match your brand voice
            </p>
            <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto">
              <Button
                onClick={onNext}
                variant="ghost"
                className="flex-1 sm:flex-none min-w-[80px] sm:min-w-[100px] text-sm sm:text-base"
              >
                Skip
              </Button>
              <Button
                onClick={handleSave}
                disabled={isSaving || !canSave}
                className="flex-1 sm:flex-none min-w-[100px] sm:min-w-[120px] text-sm sm:text-base bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white shadow-md hover:shadow-lg transition-all duration-200"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="mr-2 h-3 w-3 sm:h-4 sm:w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    Continue
                    <ArrowRight className="ml-2 h-3 w-3 sm:h-4 sm:w-4" />
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}
