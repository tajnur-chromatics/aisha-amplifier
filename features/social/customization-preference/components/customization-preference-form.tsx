"use client";

import { useEffect, useRef, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  AlertCircle,
  ArrowRight,
  Loader2,
  Settings,
  Trash2,
} from "lucide-react";
import { TagInputWithBlur as TagInput, Tag } from "@/components/common/tag-input-with-blur";
import { formTagInputStyles } from "@/components/common/styles/tag-input";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

import {
  useCustomizationPreference,
  useSaveCustomizationPreference,
  useDeleteCustomizationPreference,
} from "../hooks/use-customization-preference";
import {
  parseJsonArray,
  stringifyArray,
} from "../services/customization-preference.service";
import {
  customizationPreferenceSchema,
  type CustomizationPreferenceFormData,
} from "../validation";
import type { CreateCustomizationPreferenceRequest } from "../types";
import {
  VOICE_TONE_OPTIONS,
  FORMALITY_LEVEL_OPTIONS,
  TECHNICAL_LEVEL_OPTIONS,
  NARRATIVE_STYLE_OPTIONS,
  CTA_STYLE_OPTIONS,
  ENGAGEMENT_FOCUS_OPTIONS,
  POST_LENGTH_OPTIONS,
  HOOK_TYPE_OPTIONS,
  EMOJI_USAGE_OPTIONS,
  PUNCTUATION_STYLE_OPTIONS,
} from "../types";
import { useRouter } from "next/navigation";

interface CustomizationPreferenceFormProps {
  onNext?: () => void;
  onSkip?: () => void;
  mode?: "onboarding" | "settings";
}

export default function CustomizationPreferenceForm({
  onNext,
  onSkip,
  mode = "onboarding",
}: CustomizationPreferenceFormProps) {
  // Data fetching
  const { data: existingPreference, isLoading: isLoadingData } =
    useCustomizationPreference();
  const saveMutation = useSaveCustomizationPreference();
  const deleteMutation = useDeleteCustomizationPreference();

  // Local state
  const [error, setError] = useState<string | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [activeTagIndex, setActiveTagIndex] = useState<number | null>(null);
  const errorRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const router = useRouter();
  const isEditMode = Boolean(existingPreference?.customizationPreferenceId);
  const isSaving = saveMutation.isPending;
  const isDeleting = deleteMutation.isPending;

  // React Hook Form setup
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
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

  // Watch all form fields for auto-generating brand persona
  const formValues = watch();

  // Generate brand persona description based on filled form fields
  const generateBrandPersona = (data: Partial<CustomizationPreferenceFormData>): string => {
    const parts: string[] = [];

    // Core tone and style (always present if form is valid)
    const coreParts: string[] = [];
    if (data.voiceTone) coreParts.push(data.voiceTone);
    if (data.formalityLevel) coreParts.push(data.formalityLevel);
    if (data.technicalLevel) coreParts.push(data.technicalLevel);

    if (coreParts.length > 0) {
      parts.push(`A ${coreParts.join(" and ")} brand`);
    }

    // Narrative style
    if (data.narrativeStyle) {
      parts.push(`with a ${data.narrativeStyle} narrative style`);
    }

    // Vocabulary preferences
    const vocabParts: string[] = [];
    if (data.wordsToAvoidJson && data.wordsToAvoidJson !== "[]") {
      const wordsToAvoid = parseJsonArray(data.wordsToAvoidJson || "[]");
      if (wordsToAvoid.length > 0) {
        vocabParts.push(`avoiding terms like "${wordsToAvoid.slice(0, 3).join(", ")}"`);
      }
    }
    if (data.wordsEncouragedToUseJson && data.wordsEncouragedToUseJson !== "[]") {
      const encouragedWords = parseJsonArray(data.wordsEncouragedToUseJson || "[]");
      if (encouragedWords.length > 0) {
        vocabParts.push(`favoring words like "${encouragedWords.slice(0, 3).join(", ")}"`);
      }
    }
    if (vocabParts.length > 0) {
      parts.push(vocabParts.join(" while "));
    }

    // Cultural preference
    if (data.slangOrCulturalPreference) {
      parts.push(`${data.slangOrCulturalPreference.toLowerCase()}`);
    }

    // Post formatting
    const formatParts: string[] = [];
    if (data.punctuationStyle) {
      formatParts.push(`${data.punctuationStyle} punctuation`);
    }
    if (data.emojiUsage) {
      formatParts.push(`${data.emojiUsage} emoji usage`);
    }
    if (formatParts.length > 0) {
      parts.push(`Uses ${formatParts.join(" with ")}`);
    }

    // Engagement and CTA
    const engagementParts: string[] = [];
    if (data.engagementFocus) {
      engagementParts.push(data.engagementFocus);
    }
    if (data.ctaStyle) {
      engagementParts.push(`${data.ctaStyle} CTAs`);
    }
    if (engagementParts.length > 0) {
      parts.push(`Focuses on ${engagementParts.join(" with ")}`);
    }

    // Post preferences
    const postParts: string[] = [];
    if (data.preferredPostLength) {
      postParts.push(`${data.preferredPostLength}-length posts`);
    }
    if (data.hookType) {
      postParts.push(`${data.hookType}-based hooks`);
    }
    if (postParts.length > 0) {
      parts.push(`Prefers ${postParts.join(" with ")}`);
    }

    // Hashtag strategy
    if (
      data.hashtagMinCount !== undefined &&
      data.hashtagMaxCount !== undefined &&
      (data.hashtagMinCount > 0 || data.hashtagMaxCount > 0)
    ) {
      const hashtagRange = `${data.hashtagMinCount}-${data.hashtagMaxCount} hashtags`;
      const hashtagDesc = data.hashtagMix ? `with a ${data.hashtagMix} mix` : "";
      parts.push(`Uses ${hashtagRange}${hashtagDesc ? " " + hashtagDesc : ""}`);
    }

    // Platform and content type
    const platformParts: string[] = [];
    if (data.platformFocus) {
      platformParts.push(`on ${data.platformFocus}`);
    }
    if (data.contentTypePreference) {
      platformParts.push(`with ${data.contentTypePreference}`);
    }
    if (platformParts.length > 0) {
      parts.push(`Primarily active ${platformParts.join(" ")}`);
    }

    // Join all parts with appropriate punctuation
    let persona = parts.join(". ");

    // Capitalize first letter and add period if not already there
    if (persona) {
      persona = persona.charAt(0).toUpperCase() + persona.slice(1);
      if (!persona.endsWith(".")) {
        persona += ".";
      }
    }

    return persona;
  };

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
    setError(null);
  }, [existingPreference, reset]);

  // Auto-generate brand persona description whenever form values change
  useEffect(() => {
    // Only auto-generate if not in edit mode or if user hasn't manually edited the description
    const generatedPersona = generateBrandPersona(formValues);
    if (
      generatedPersona &&
      (!existingPreference ||
        formValues.brandPersonaDescription === existingPreference.brandPersonaDescription ||
        !formValues.brandPersonaDescription)
    ) {
      setValue("brandPersonaDescription", generatedPersona, { shouldValidate: false });
    }
  }, [
    formValues.voiceTone,
    formValues.formalityLevel,
    formValues.technicalLevel,
    formValues.narrativeStyle,
    formValues.wordsToAvoidJson,
    formValues.wordsEncouragedToUseJson,
    formValues.slangOrCulturalPreference,
    formValues.ctaStyle,
    formValues.engagementFocus,
    formValues.preferredPostLength,
    formValues.hookType,
    formValues.emojiUsage,
    formValues.punctuationStyle,
    formValues.hashtagMinCount,
    formValues.hashtagMaxCount,
    formValues.hashtagMix,
    formValues.platformFocus,
    formValues.contentTypePreference,
  ]);

  // Format validation errors from API
  const formatValidationErrors = (errorResponse: unknown): string => {
    if (
      errorResponse &&
      typeof errorResponse === "object" &&
      "errors" in errorResponse &&
      typeof errorResponse.errors === "object" &&
      errorResponse.errors !== null
    ) {
      const errorMessages: string[] = [];
      Object.entries(errorResponse.errors).forEach(([field, messages]) => {
        if (Array.isArray(messages)) {
          messages.forEach((msg: string) => {
            errorMessages.push(`• ${field}: ${msg}`);
          });
        }
      });
      if (errorMessages.length > 0) {
        return errorMessages.join("\n");
      }
    }

    if (
      errorResponse &&
      typeof errorResponse === "object" &&
      "message" in errorResponse
    ) {
      return String(errorResponse.message);
    }

    if (typeof errorResponse === "string") {
      return errorResponse;
    }

    return "Failed to save customization preference";
  };

  // Form submission handler
  const onSubmit = async (data: CustomizationPreferenceFormData) => {
    setError(null);

    // Check for validation errors and scroll to first error field
    if (Object.keys(errors).length > 0 && formRef.current) {
      const firstErrorField = formRef.current.querySelector('[aria-invalid="true"]');
      if (firstErrorField) {
        setTimeout(() => {
          firstErrorField.scrollIntoView({ behavior: "smooth", block: "center" });
        }, 100);
      }
      return;
    }

    try {
      // Prepare payload with defaults for optional fields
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

      await saveMutation.mutateAsync(payload);
      if (onNext) {
        onNext();
      }
    } catch (err: unknown) {
      const errorData =
        err && typeof err === "object" && "response" in err
          ? (err as { response?: { data?: unknown } }).response?.data
          : undefined;
      const errorMessage = formatValidationErrors(errorData || err);
      setError(errorMessage);

      setTimeout(() => {
        errorRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 100);
    }
  };

  // Delete handler
  const handleDelete = async () => {
    if (!existingPreference?.customizationPreferenceId) return;

    try {
      await deleteMutation.mutateAsync(
        existingPreference.customizationPreferenceId
      );
      setDeleteDialogOpen(false);
      // Reset form to default values after clearing
      reset({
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
      });
    } catch (err) {
      console.error("Failed to delete:", err);
      setDeleteDialogOpen(false);
    }
  };

  // Loading state
  if (isLoadingData) {
    return (
      <Card className="w-full max-w-4xl mx-auto overflow-hidden border-0 shadow-xl">
        <div className="p-4 sm:p-6 md:p-12">
          <div className="flex flex-col items-center justify-center space-y-4 sm:space-y-6">
            <Loader2 className="h-8 w-8 sm:h-10 sm:w-10 animate-spin text-primary" />
            <p className="text-sm sm:text-base text-muted-foreground">
              Loading customization preferences...
            </p>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <>
      <Card className="w-full max-w-4xl mx-auto overflow-hidden border-0 shadow-xl">
        <div className="bg-gradient-to-br from-slate-50 via-white to-slate-50 dark:from-gray-900 dark:via-gray-950 dark:to-gray-900">
          {/* Header */}
          <div className="px-4 sm:px-6 md:px-12 pt-6 sm:pt-8 md:pt-12 pb-4 sm:pb-6 md:pb-8">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-3 sm:space-y-4">
                <div className="flex items-center gap-3">
                  <div className="bg-purple-50 dark:bg-purple-950/30 p-2 sm:p-3 rounded-xl">
                    <Settings className="w-6 h-6 sm:w-8 sm:h-8 text-purple-600 dark:text-purple-400" />
                  </div>
                  <div>
                    <h2 className="text-xl sm:text-2xl md:text-3xl font-bold tracking-tight">
                      Customization Preferences
                    </h2>
                    <p className="text-xs sm:text-sm text-muted-foreground">
                      {isEditMode ? "Update" : "Configure"} AI content
                      generation settings
                    </p>
                  </div>
                </div>
              </div>
              {isEditMode && (
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => setDeleteDialogOpen(true)}
                  disabled={isDeleting}
                >
                  <Trash2 className="h-4 w-4 mr-1" />
                  Clear Customization
                </Button>
              )}
            </div>
          </div>

          {/* Form Content */}
          <div className="px-4 sm:px-6 md:px-12 pb-6 sm:pb-8 md:pb-10">
            <form ref={formRef} onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {/* Error Alert */}
              {error && (
                <Alert
                  ref={errorRef}
                  variant="destructive"
                  className="whitespace-pre-line"
                >
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              {/* Section 1: Tone and Style */}
              <div className="space-y-4 border-b pb-6">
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
              <div className="space-y-4 border-b pb-6">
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
                  <p className="text-xs text-muted-foreground">
                    Press Enter to add multiple words to avoid
                  </p>
                  {errors.wordsToAvoidJson && (
                    <p className="text-sm text-destructive">
                      {errors.wordsToAvoidJson.message}
                    </p>
                  )}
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
                  <p className="text-xs text-muted-foreground">
                    Press Enter to add multiple encouraged words
                  </p>
                  {errors.wordsEncouragedToUseJson && (
                    <p className="text-sm text-destructive">
                      {errors.wordsEncouragedToUseJson.message}
                    </p>
                  )}
                </div>

                {/* Slang or Cultural Preference */}
                <div className="space-y-2">
                  <Label>Slang or Cultural Preference</Label>
                  <Input
                    placeholder="e.g., Allow light slang and culturally relevant phrases"
                    {...register("slangOrCulturalPreference")}
                  />
                  {errors.slangOrCulturalPreference && (
                    <p className="text-sm text-destructive">
                      {errors.slangOrCulturalPreference.message}
                    </p>
                  )}
                </div>
              </div>

              {/* Section 3: CTA & Engagement */}
              <div className="space-y-4 border-b pb-6">
                <h3 className="text-lg font-semibold">
                  Call-to-Action & Engagement
                </h3>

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
                  {errors.ctaStyle && (
                    <p className="text-sm text-destructive">
                      {errors.ctaStyle.message}
                    </p>
                  )}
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
                  {errors.engagementFocus && (
                    <p className="text-sm text-destructive">
                      {errors.engagementFocus.message}
                    </p>
                  )}
                </div>
              </div>

              {/* Section 4: Post Formatting */}
              <div className="space-y-4 border-b pb-6">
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
                  {errors.preferredPostLength && (
                    <p className="text-sm text-destructive">
                      {errors.preferredPostLength.message}
                    </p>
                  )}
                </div>

                {/* Hook Type */}
                <div className="space-y-2">
                  <Label>Hook Type</Label>
                  <Controller
                    name="hookType"
                    control={control}
                    render={({ field }) => (
                      <Select
                        key={field.value || "empty"}
                        value={field.value}
                        onValueChange={field.onChange}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select hook type" />
                        </SelectTrigger>
                        <SelectContent>
                          {HOOK_TYPE_OPTIONS.map((option) => (
                            <SelectItem key={option} value={option}>
                              {option}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                  {errors.hookType && (
                    <p className="text-sm text-destructive">
                      {errors.hookType.message}
                    </p>
                  )}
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
                  {errors.emojiUsage && (
                    <p className="text-sm text-destructive">
                      {errors.emojiUsage.message}
                    </p>
                  )}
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
                  {errors.punctuationStyle && (
                    <p className="text-sm text-destructive">
                      {errors.punctuationStyle.message}
                    </p>
                  )}
                </div>
              </div>

              {/* Section 5: Hashtag Strategy */}
              <div className="space-y-4 border-b pb-6">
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
                    {errors.hashtagMinCount && (
                      <p className="text-sm text-destructive">
                        {errors.hashtagMinCount.message}
                      </p>
                    )}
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
                    {errors.hashtagMaxCount && (
                      <p className="text-sm text-destructive">
                        {errors.hashtagMaxCount.message}
                      </p>
                    )}
                  </div>
                </div>

                {/* Hashtag Mix */}
                <div className="space-y-2">
                  <Label>Hashtag Mix</Label>
                  <Input
                    placeholder="e.g., Branded, Trending, Niche"
                    {...register("hashtagMix")}
                  />
                  {errors.hashtagMix && (
                    <p className="text-sm text-destructive">
                      {errors.hashtagMix.message}
                    </p>
                  )}
                </div>
              </div>

              {/* Section 6: Platform & Brand */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">
                  Platform & Brand Persona
                </h3>

                {/* Platform Focus */}
                <div className="space-y-2">
                  <Label>Platform Focus</Label>
                  <Input
                    placeholder="e.g., Instagram, TikTok"
                    {...register("platformFocus")}
                  />
                  {errors.platformFocus && (
                    <p className="text-sm text-destructive">
                      {errors.platformFocus.message}
                    </p>
                  )}
                </div>

                {/* Content Type Preference */}
                <div className="space-y-2">
                  <Label>Content Type Preference</Label>
                  <Input
                    placeholder="e.g., Reels, Carousel Posts"
                    {...register("contentTypePreference")}
                  />
                  {errors.contentTypePreference && (
                    <p className="text-sm text-destructive">
                      {errors.contentTypePreference.message}
                    </p>
                  )}
                </div>

                {/* Brand Persona Description */}
                <div className="space-y-2">
                  <Label>Brand Persona Description</Label>
                  <Controller
                    name="brandPersonaDescription"
                    control={control}
                    render={({ field }) => (
                      <>
                        <Textarea
                          placeholder="Auto-generated based on your inputs (you can edit this)..."
                          value={field.value || ""}
                          onChange={field.onChange}
                          rows={4}
                          maxLength={1000}
                        />
                        <p className="text-xs text-muted-foreground text-right">
                          {(field.value || "").length}/1000 characters
                        </p>
                      </>
                    )}
                  />
                  {errors.brandPersonaDescription && (
                    <p className="text-sm text-destructive">
                      {errors.brandPersonaDescription.message}
                    </p>
                  )}
                </div>
              </div>
            </form>
          </div>

          {/* Footer */}
          <div className="bg-gray-50 dark:bg-gray-900/50 px-4 sm:px-6 md:px-12 py-4 sm:py-6 border-t border-gray-100 dark:border-gray-800">
            <p className="text-[10px] sm:text-xs text-muted-foreground text-center">
              Configure AI behavior to match your brand voice
            </p>
            <div className={`flex items-center gap-2 mt-5 ${mode === "settings" ? "justify-end" : "justify-between"}`}>
              {mode === "onboarding" && (
                <Button
                  type="button"
                  variant="outline"
                  className=""
                  onClick={() =>
                    router.push(
                      "/social-studio/facebook-instagram/onboarding?step=4"
                    )
                  }
                >
                  Back
                </Button>
              )}
              <div className="flex items-center gap-2">
                {onSkip && mode === "onboarding" && (
                  <Button
                    onClick={onSkip}
                    variant="ghost"
                    type="button"
                    className="text-sm sm:text-base"
                  >
                    Skip
                  </Button>
                )}
                <Button
                  onClick={handleSubmit(onSubmit)}
                  disabled={isSaving}
                  className="text-sm sm:text-base bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white shadow-md hover:shadow-lg transition-all duration-200"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="mr-2 h-3 w-3 sm:h-4 sm:w-4 animate-spin" />
                      Saving...
                    </>
                  ) : mode === "settings" ? (
                    "Save"
                  ) : (
                    <>
                      Save and Continue
                      <ArrowRight className="ml-2 h-3 w-3 sm:h-4 sm:w-4" />
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Clear Customization Preferences?
            </AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently clear your customization preferences. This
              action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive hover:bg-destructive/90"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Clearing...
                </>
              ) : (
                "Clear"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
