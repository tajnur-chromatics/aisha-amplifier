"use client";

import { formTagInputStyles } from "@/components/common/styles/tag-input";
import {
  Tag,
  TagInputWithBlur as TagInput,
} from "@/components/common/tag-input-with-blur";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Save, Wand2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";

import {
  useCustomizationPreference,
  useSaveCustomizationPreference,
} from "@/features/social/customization-preference/hooks/use-customization-preference";
import {
  parseJsonArray,
  stringifyArray,
} from "@/features/social/customization-preference/services/customization-preference.service";
import type { CreateCustomizationPreferenceRequest } from "@/features/social/customization-preference/types";
import {
  CTA_STYLE_OPTIONS,
  EMOJI_USAGE_OPTIONS,
  ENGAGEMENT_FOCUS_OPTIONS,
  FORMALITY_LEVEL_OPTIONS,
  HOOK_TYPE_OPTIONS,
  NARRATIVE_STYLE_OPTIONS,
  POST_LENGTH_OPTIONS,
  PUNCTUATION_STYLE_OPTIONS,
  TECHNICAL_LEVEL_OPTIONS,
  VOICE_TONE_OPTIONS,
} from "@/features/social/customization-preference/types";
import {
  customizationPreferenceSchema,
  type CustomizationPreferenceFormData,
} from "@/features/social/customization-preference/validation";

interface SettingCustomizationPreferenceProps {
  onNext?: () => void;
}

export default function SettingCustomizationPreference({
  onNext,
}: SettingCustomizationPreferenceProps) {
  const { data: existingPreference, isLoading: isLoadingData } =
    useCustomizationPreference();
  const saveMutation = useSaveCustomizationPreference();

  const [activeTagIndex, setActiveTagIndex] = useState<number | null>(null);
  const isSaving = saveMutation.isPending;

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<CustomizationPreferenceFormData>({
    resolver: zodResolver(customizationPreferenceSchema),
    defaultValues: {
      voiceTone: "",
      formalityLevel: "",
      technicalLevel: "",
      narrativeStyle: "",
      wordsToAvoidJson: "[]",
      wordsEncouragedToUseJson: "[]",
      slangOrCulturalPreference: "",
      ctaStyle: "",
      engagementFocus: "",
      preferredPostLength: "",
      hookType: "",
      emojiUsage: "",
      punctuationStyle: "",
      hashtagMinCount: 0,
      hashtagMaxCount: 0,
      hashtagMix: "",
      platformFocus: "",
      contentTypePreference: "",
      brandPersonaDescription: "",
    },
  });

  // Load existing data
  useEffect(() => {
    if (existingPreference) {
      reset({
        voiceTone: existingPreference.voiceTone || "",
        formalityLevel: existingPreference.formalityLevel || "",
        technicalLevel: existingPreference.technicalLevel || "",
        narrativeStyle: existingPreference.narrativeStyle || "",
        wordsToAvoidJson: existingPreference.wordsToAvoidJson || "[]",
        wordsEncouragedToUseJson:
          existingPreference.wordsEncouragedToUseJson || "[]",
        slangOrCulturalPreference:
          existingPreference.slangOrCulturalPreference || "",
        ctaStyle: existingPreference.ctaStyle || "",
        engagementFocus: existingPreference.engagementFocus || "",
        preferredPostLength: existingPreference.preferredPostLength || "",
        hookType: existingPreference.hookType || "",
        emojiUsage: existingPreference.emojiUsage || "",
        punctuationStyle: existingPreference.punctuationStyle || "",
        hashtagMinCount: existingPreference.hashtagMinCount || 0,
        hashtagMaxCount: existingPreference.hashtagMaxCount || 0,
        hashtagMix: existingPreference.hashtagMix || "",
        platformFocus: existingPreference.platformFocus || "",
        contentTypePreference: existingPreference.contentTypePreference || "",
        brandPersonaDescription:
          existingPreference.brandPersonaDescription || "",
      });
    }
  }, [existingPreference, reset]);

  const onSubmit = async (data: CustomizationPreferenceFormData) => {
    const payload: CreateCustomizationPreferenceRequest = {
      voiceTone: data.voiceTone || "",
      formalityLevel: data.formalityLevel || "",
      technicalLevel: data.technicalLevel || "",
      narrativeStyle: data.narrativeStyle || "",
      wordsToAvoidJson: data.wordsToAvoidJson || "[]",
      wordsEncouragedToUseJson: data.wordsEncouragedToUseJson || "[]",
      slangOrCulturalPreference: data.slangOrCulturalPreference || "",
      ctaStyle: data.ctaStyle || "",
      engagementFocus: data.engagementFocus || "",
      preferredPostLength: data.preferredPostLength || "",
      hookType: data.hookType || "",
      emojiUsage: data.emojiUsage || "",
      punctuationStyle: data.punctuationStyle || "",
      hashtagMinCount: data.hashtagMinCount ?? 0,
      hashtagMaxCount: data.hashtagMaxCount ?? 0,
      hashtagMix: data.hashtagMix || "",
      platformFocus: data.platformFocus || "",
      contentTypePreference: data.contentTypePreference || "",
      brandPersonaDescription: data.brandPersonaDescription || "",
    };

    try {
      await saveMutation.mutateAsync(payload);
      onNext?.();
    } catch (error) {
      console.error("Failed to save customization preference:", error);
    }
  };

  if (isLoadingData) {
    return (
      <Card className="w-full overflow-hidden border-0 rounded-[24px] p-5 bg-white/35 dark:bg-white/10">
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
    <Card className="w-full overflow-hidden border-0 rounded-[24px] p-5 bg-white/35 dark:bg-white/10">
      <form onSubmit={handleSubmit(onSubmit)} className="px-4 space-y-6">
        {/* Section 1: Tone and Style */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Tone and Style</h3>

          {/* Voice Tone */}
          <div className="space-y-2">
            <Label>Voice Tone</Label>
            <Controller
              name="voiceTone"
              control={control}
              render={({ field }) => (
                <Select
                  key={field.value || "empty"}
                  value={field.value}
                  onValueChange={field.onChange}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select voice tone" />
                  </SelectTrigger>
                  <SelectContent>
                    {VOICE_TONE_OPTIONS.map((option) => (
                      <SelectItem key={option} value={option}>
                        {option}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.voiceTone && (
              <p className="text-sm text-destructive">
                {errors.voiceTone.message}
              </p>
            )}
          </div>

          {/* Formality Level */}
          <div className="space-y-2">
            <Label>Formality Level</Label>
            <Controller
              name="formalityLevel"
              control={control}
              render={({ field }) => (
                <Select
                  key={field.value || "empty"}
                  value={field.value}
                  onValueChange={field.onChange}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select formality level" />
                  </SelectTrigger>
                  <SelectContent>
                    {FORMALITY_LEVEL_OPTIONS.map((option) => (
                      <SelectItem key={option} value={option}>
                        {option}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.formalityLevel && (
              <p className="text-sm text-destructive">
                {errors.formalityLevel.message}
              </p>
            )}
          </div>

          {/* Technical Level */}
          <div className="space-y-2">
            <Label>Technical Level</Label>
            <Controller
              name="technicalLevel"
              control={control}
              render={({ field }) => (
                <Select
                  key={field.value || "empty"}
                  value={field.value}
                  onValueChange={field.onChange}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select technical level" />
                  </SelectTrigger>
                  <SelectContent>
                    {TECHNICAL_LEVEL_OPTIONS.map((option) => (
                      <SelectItem key={option} value={option}>
                        {option}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.technicalLevel && (
              <p className="text-sm text-destructive">
                {errors.technicalLevel.message}
              </p>
            )}
          </div>

          {/* Narrative Style */}
          <div className="space-y-2">
            <Label>Narrative Style</Label>
            <Controller
              name="narrativeStyle"
              control={control}
              render={({ field }) => (
                <Select
                  key={field.value || "empty"}
                  value={field.value}
                  onValueChange={field.onChange}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select narrative style" />
                  </SelectTrigger>
                  <SelectContent>
                    {NARRATIVE_STYLE_OPTIONS.map((option) => (
                      <SelectItem key={option} value={option}>
                        {option}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.narrativeStyle && (
              <p className="text-sm text-destructive">
                {errors.narrativeStyle.message}
              </p>
            )}
          </div>
        </div>

        {/* Section 2: Language & Words */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Language & Vocabulary</h3>

          {/* Words to Avoid */}
          <div className="space-y-2">
            <Label>Words to Avoid</Label>
            <Controller
              name="wordsToAvoidJson"
              control={control}
              render={({ field }) => {
                const wordsArray = parseJsonArray(field.value || "[]");
                const tags: Tag[] = wordsArray.map((text, i) => ({
                  id: `avoid-${i}`,
                  text: text.trim(),
                }));

                return (
                  <TagInput
                    tags={tags}
                    setTags={(newTags) => {
                      const tagArray = newTags as Tag[];
                      const words = tagArray.map((t) => t.text);
                      field.onChange(stringifyArray(words));
                    }}
                    placeholder="Type and press enter..."
                    styleClasses={formTagInputStyles}
                    activeTagIndex={activeTagIndex}
                    setActiveTagIndex={setActiveTagIndex}
                    inlineTags={false}
                    inputFieldPosition="top"
                  />
                );
              }}
            />
          </div>

          {/* Words Encouraged to Use */}
          <div className="space-y-2">
            <Label>Words Encouraged to Use</Label>
            <Controller
              name="wordsEncouragedToUseJson"
              control={control}
              render={({ field }) => {
                const wordsArray = parseJsonArray(field.value || "[]");
                const tags: Tag[] = wordsArray.map((text, i) => ({
                  id: `encouraged-${i}`,
                  text: text.trim(),
                }));

                return (
                  <TagInput
                    tags={tags}
                    setTags={(newTags) => {
                      const tagArray = newTags as Tag[];
                      const words = tagArray.map((t) => t.text);
                      field.onChange(stringifyArray(words));
                    }}
                    placeholder="Type and press enter..."
                    styleClasses={formTagInputStyles}
                    activeTagIndex={activeTagIndex}
                    setActiveTagIndex={setActiveTagIndex}
                    inlineTags={false}
                    inputFieldPosition="top"
                  />
                );
              }}
            />
          </div>

          {/* Slang or Cultural Preference */}
          <div className="space-y-2">
            <Label>Slang or Cultural Preference</Label>
            <Input
              placeholder="e.g., Allow light slang and culturally relevant phrases"
              {...register("slangOrCulturalPreference")}
            />
          </div>
        </div>

        {/* Section 3: CTA & Engagement */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Call-to-Action & Engagement</h3>

          {/* CTA Style */}
          <div className="space-y-2">
            <Label>CTA Style</Label>
            <Controller
              name="ctaStyle"
              control={control}
              render={({ field }) => (
                <Select
                  key={field.value || "empty"}
                  value={field.value}
                  onValueChange={field.onChange}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select CTA style" />
                  </SelectTrigger>
                  <SelectContent>
                    {CTA_STYLE_OPTIONS.map((option) => (
                      <SelectItem key={option} value={option}>
                        {option}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          {/* Engagement Focus */}
          <div className="space-y-2">
            <Label>Engagement Focus</Label>
            <Controller
              name="engagementFocus"
              control={control}
              render={({ field }) => (
                <Select
                  key={field.value || "empty"}
                  value={field.value}
                  onValueChange={field.onChange}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select engagement focus" />
                  </SelectTrigger>
                  <SelectContent>
                    {ENGAGEMENT_FOCUS_OPTIONS.map((option) => (
                      <SelectItem key={option} value={option}>
                        {option}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>
        </div>

        {/* Section 4: Post Formatting */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Post Formatting</h3>

          {/* Preferred Post Length */}
          <div className="space-y-2">
            <Label>Preferred Post Length</Label>
            <Controller
              name="preferredPostLength"
              control={control}
              render={({ field }) => (
                <Select
                  key={field.value || "empty"}
                  value={field.value}
                  onValueChange={field.onChange}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select post length" />
                  </SelectTrigger>
                  <SelectContent>
                    {POST_LENGTH_OPTIONS.map((option) => (
                      <SelectItem key={option} value={option}>
                        {option}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          {/* Hook Type - Multi-select badges */}
          <div className="space-y-2">
            <Label>Hook Types</Label>
            <Controller
              name="hookType"
              control={control}
              render={({ field }) => {
                const selectedTypes = field.value
                  ? field.value.split(", ").filter(Boolean)
                  : [];

                const toggleHookType = (type: string) => {
                  const newTypes = selectedTypes.includes(type)
                    ? selectedTypes.filter((t) => t !== type)
                    : [...selectedTypes, type];
                  field.onChange(newTypes.join(", "));
                };

                return (
                  <div className="flex flex-wrap gap-2">
                    {HOOK_TYPE_OPTIONS.map((type) => (
                      <Badge
                        key={type}
                        variant={
                          selectedTypes.includes(type) ? "default" : "outline"
                        }
                        className="cursor-pointer text-xs sm:text-sm px-2 sm:px-3 py-1"
                        onClick={() => toggleHookType(type)}
                      >
                        {type}
                      </Badge>
                    ))}
                  </div>
                );
              }}
            />
          </div>

          {/* Emoji Usage */}
          <div className="space-y-2">
            <Label>Emoji Usage</Label>
            <Controller
              name="emojiUsage"
              control={control}
              render={({ field }) => (
                <Select
                  key={field.value || "empty"}
                  value={field.value}
                  onValueChange={field.onChange}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select emoji usage" />
                  </SelectTrigger>
                  <SelectContent>
                    {EMOJI_USAGE_OPTIONS.map((option) => (
                      <SelectItem key={option} value={option}>
                        {option}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          {/* Punctuation Style */}
          <div className="space-y-2">
            <Label>Punctuation Style</Label>
            <Controller
              name="punctuationStyle"
              control={control}
              render={({ field }) => (
                <Select
                  key={field.value || "empty"}
                  value={field.value}
                  onValueChange={field.onChange}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select punctuation style" />
                  </SelectTrigger>
                  <SelectContent>
                    {PUNCTUATION_STYLE_OPTIONS.map((option) => (
                      <SelectItem key={option} value={option}>
                        {option}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>
        </div>

        {/* Section 5: Hashtag Strategy */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Hashtag Strategy</h3>

          <div className="grid grid-cols-2 gap-4">
            {/* Hashtag Min Count */}
            <div className="space-y-2">
              <Label>Minimum Hashtags</Label>
              <Input
                type="number"
                min={0}
                max={30}
                {...register("hashtagMinCount", { valueAsNumber: true })}
              />
            </div>

            {/* Hashtag Max Count */}
            <div className="space-y-2">
              <Label>Maximum Hashtags</Label>
              <Input
                type="number"
                min={0}
                max={30}
                {...register("hashtagMaxCount", { valueAsNumber: true })}
              />
            </div>
          </div>

          {/* Hashtag Mix */}
          <div className="space-y-2">
            <Label>Hashtag Mix</Label>
            <Input
              placeholder="e.g., Branded, Trending, Niche"
              {...register("hashtagMix")}
            />
          </div>
        </div>

        {/* Section 6: Platform & Brand */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Platform & Brand Persona</h3>

          {/* Platform Focus */}
          <div className="space-y-2">
            <Label>Platform Focus</Label>
            <Input
              placeholder="e.g., Instagram, TikTok"
              {...register("platformFocus")}
            />
          </div>

          {/* Content Type Preference */}
          <div className="space-y-2">
            <Label>Content Type Preference</Label>
            <Input
              placeholder="e.g., Reels, Carousel Posts"
              {...register("contentTypePreference")}
            />
          </div>

          {/* Brand Persona Description */}
          <div className="space-y-2">
            <Label>Brand Persona Description</Label>
            <Textarea
              placeholder="Describe your brand persona..."
              {...register("brandPersonaDescription")}
              rows={4}
              maxLength={1000}
            />
          </div>
        </div>

        {/* Info Box */}
        <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-950/20 dark:to-pink-950/20 border border-purple-200 dark:border-purple-800/30 rounded-xl p-3 sm:p-4">
          <div className="flex gap-2 sm:gap-3">
            <Wand2 className="h-4 w-4 sm:h-5 sm:w-5 text-purple-600 dark:text-purple-400 flex-shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm">
              <p className="text-purple-800 dark:text-purple-200 font-medium mb-1">
                AI Customization
              </p>
              <p className="text-purple-700 dark:text-purple-300">
                These settings help AI maintain your brand voice and create
                content that matches your style preferences.
              </p>
            </div>
          </div>
        </div>

        <Button type="submit" disabled={isSaving} className="w-full">
          {isSaving ? (
            <>
              <Loader2 className="mr-2 h-3 w-3 sm:h-4 sm:w-4 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="mr-2 h-4 w-4" />
              Save Settings
            </>
          )}
        </Button>
      </form>
    </Card>
  );
}
