"use client";

import { formTagInputStyles } from "@/components/common/styles/tag-input";
import {
  Tag,
  TagInputWithBlur as TagInput,
} from "@/components/common/tag-input-with-blur";
import { Alert, AlertDescription } from "@/components/ui/alert";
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
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Loader2,
  Lock,
  Scale,
  Shield,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";

import { useRouter } from "next/navigation";
import {
  useDeleteSafetyGuardrails,
  useSafetyGuardrails,
  useSaveSafetyGuardrails,
} from "../hooks/use-safety-guardrails";
import { transformToFormData } from "../services/safety-guardrails.service";
import {
  safetyGuardrailsSchema,
  type SafetyGuardrailsFormData,
} from "../validation";

const PROFANITY_FILTER_LEVELS = ["Off", "Mild", "Moderate", "Strict"];

const DISCLAIMER_TYPE_OPTIONS = [
  "Sponsored Content",
  "Affiliate Links",
  "Medical Disclaimer",
  "Financial Disclaimer",
];

interface SafetyGuardrailsFormProps {
  onNext?: () => void;
  onSkip?: () => void;
}

export default function SafetyGuardrailsForm({
  onNext,
  onSkip,
}: SafetyGuardrailsFormProps) {
  const {
    data: existingGuardrails,
    isLoading,
    error: fetchError,
  } = useSafetyGuardrails();
  const saveMutation = useSaveSafetyGuardrails();
  const deleteMutation = useDeleteSafetyGuardrails();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [forbiddenTopicTags, setForbiddenTopicTags] = useState<Tag[]>([]);
  const [forbiddenKeywordTags, setForbiddenKeywordTags] = useState<Tag[]>([]);
  const [sensitiveTopicTags, setSensitiveTopicTags] = useState<Tag[]>([]);
  const [disclaimerTypeTags, setDisclaimerTypeTags] = useState<Tag[]>([]);
  const [activeTagIndex, setActiveTagIndex] = useState<number | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const {
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { isSubmitting, errors },
  } = useForm<SafetyGuardrailsFormData>({
    resolver: zodResolver(safetyGuardrailsSchema),
    defaultValues: {
      requireManualReviewForAllPosts: true,
      autoApprovalConfidenceThreshold: 75,
      profanityFilterLevel: "Moderate",
      detectOffensiveLanguage: true,
      detectViolence: true,
      detectHateSpeech: true,
      detectAdultContent: true,
      detectMisinformation: true,
      detectPoliticalBias: false,
      autoAddDisclaimer: true,
      disclaimerType: [],
      blockPersonalDataInPosts: true,
      detectSensitivePersonalInfo: true,
      forbiddenTopics: [],
      forbiddenKeywords: [],
      sensitiveTopicWarnings: [],
      logAllFlaggedContent: true,
      notifyAdminOnViolation: true,
    },
  });

  const autoApprovalThresholdValue = watch("autoApprovalConfidenceThreshold");
  const requireManualReview = watch("requireManualReviewForAllPosts");

  useEffect(() => {
    if (existingGuardrails) {
      const formData = transformToFormData(existingGuardrails);
      reset(formData);

      setForbiddenTopicTags(
        formData.forbiddenTopics.map((text, i) => ({
          id: `topic-${i}`,
          text,
        }))
      );

      setForbiddenKeywordTags(
        formData.forbiddenKeywords.map((text, i) => ({
          id: `keyword-${i}`,
          text,
        }))
      );

      setSensitiveTopicTags(
        formData.sensitiveTopicWarnings.map((text, i) => ({
          id: `sensitive-${i}`,
          text,
        }))
      );

      setDisclaimerTypeTags(
        formData.disclaimerType.map((text, i) => ({
          id: `disclaimer-${i}`,
          text,
        }))
      );
    }
    setError(null);
  }, [existingGuardrails, reset]);

  const onSubmit = async (data: SafetyGuardrailsFormData) => {
    try {
      setError(null);

      // Scroll to first error if validation fails
      if (Object.keys(errors).length > 0 && formRef.current) {
        const firstErrorField = formRef.current.querySelector(
          '[aria-invalid="true"]'
        );
        if (firstErrorField) {
          firstErrorField.scrollIntoView({
            behavior: "smooth",
            block: "center",
          });
        }
        return;
      }

      const formData = {
        ...data,
        forbiddenTopics: forbiddenTopicTags.map((tag) => tag.text),
        forbiddenKeywords: forbiddenKeywordTags.map((tag) => tag.text),
        sensitiveTopicWarnings: sensitiveTopicTags.map((tag) => tag.text),
        disclaimerType: disclaimerTypeTags.map((tag) => tag.text),
      };

      await saveMutation.mutateAsync(formData);

      if (onNext) {
        onNext();
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to save safety guardrails. Please try again."
      );
    }
  };

  const handleDelete = async () => {
    if (!existingGuardrails?.guardrailsAndSafetyId) return;

    try {
      setError(null);
      await deleteMutation.mutateAsync(
        existingGuardrails.guardrailsAndSafetyId
      );
      reset();
      setForbiddenTopicTags([]);
      setForbiddenKeywordTags([]);
      setSensitiveTopicTags([]);
      setDisclaimerTypeTags([]);
      setShowDeleteDialog(false);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to delete safety guardrails. Please try again."
      );
    }
  };

  if (isLoading) {
    return (
      <Card className="w-full max-w-4xl mx-auto overflow-hidden border-0 shadow-xl">
        <div className="p-4 sm:p-6 md:p-12">
          <div className="flex flex-col items-center justify-center space-y-4 sm:space-y-6">
            <Loader2 className="h-8 w-8 sm:h-10 sm:w-10 animate-spin text-primary" />
            <p className="text-sm sm:text-base text-muted-foreground">
              Loading safety guardrails...
            </p>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-4xl mx-auto overflow-hidden border-0 shadow-xl">
      <form ref={formRef} onSubmit={handleSubmit(onSubmit)}>
        <div className="bg-gradient-to-br from-slate-50 via-white to-slate-50 dark:from-gray-900 dark:via-gray-950 dark:to-gray-900">
          {/* Header */}
          <div className="px-4 sm:px-6 md:px-12 pt-6 sm:pt-8 md:pt-12 pb-4 sm:pb-6 md:pb-8">
            <div className="text-center space-y-3 sm:space-y-4 max-w-2xl mx-auto">
              <div className="flex justify-center mb-4 sm:mb-6">
                <div className="bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-950/30 dark:to-cyan-950/30 p-3 sm:p-4 rounded-2xl">
                  <Shield className="w-8 h-8 sm:w-10 sm:h-10 text-blue-600 dark:text-blue-400" />
                </div>
              </div>
              <h2 className="text-xl sm:text-2xl md:text-3xl font-bold tracking-tight">
                Guardrails & Safety
              </h2>
              <p className="text-sm sm:text-base md:text-lg text-muted-foreground leading-relaxed">
                Set safety rules and approval workflows to ensure all
                AI-generated content meets your brand standards.
              </p>
            </div>
          </div>

          {/* Error Display */}
          {error && (
            <div className="px-4 sm:px-6 md:px-12 pb-4">
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            </div>
          )}

          {/* Form Content */}
          <div className="px-4 sm:px-6 md:px-12 pb-6 sm:pb-8 md:pb-10 space-y-6 sm:space-y-8">
            {/* 1. Approval & Review Controls */}
            <div className="space-y-4 border-b pb-6">
              <div className="flex items-center gap-3">
                <div className="bg-blue-100 dark:bg-blue-900/30 p-2 rounded-lg">
                  <Shield className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold">Approval & Review</h3>
                  <p className="text-xs text-muted-foreground">
                    Control when posts need manual approval
                  </p>
                </div>
              </div>

              {/* Manual Review Toggle */}
              <Controller
                name="requireManualReviewForAllPosts"
                control={control}
                render={({ field }) => (
                  <div className="flex items-center justify-between bg-white dark:bg-gray-800/50 p-4 rounded-lg">
                    <div className="space-y-0.5">
                      <Label className="text-sm font-medium">
                        Require Manual Review for All Posts
                      </Label>
                      <p className="text-xs text-muted-foreground">
                        Review every post before publishing
                      </p>
                    </div>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </div>
                )}
              />

              {/* Auto-Approval Threshold */}
              {!requireManualReview && (
                <Controller
                  name="autoApprovalConfidenceThreshold"
                  control={control}
                  render={({ field }) => (
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <Label className="text-sm">
                          Auto-Approval Confidence Threshold
                        </Label>
                        <span className="text-xs text-muted-foreground">
                          {autoApprovalThresholdValue}%
                        </span>
                      </div>
                      <Slider
                        value={[field.value ?? 75]}
                        onValueChange={(values) => field.onChange(values[0])}
                        max={100}
                        step={5}
                        className="w-full"
                      />
                      <p className="text-xs text-muted-foreground">
                        Only approve posts if AI confidence is{" "}
                        {autoApprovalThresholdValue}% or higher
                      </p>
                    </div>
                  )}
                />
              )}
            </div>

            {/* 2. Content Safety Filters */}
            <div className="space-y-4 border-b pb-6">
              <div className="flex items-center gap-3">
                <div className="bg-orange-100 dark:bg-orange-900/30 p-2 rounded-lg">
                  <AlertTriangle className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold">Content Safety</h3>
                  <p className="text-xs text-muted-foreground">
                    Filter inappropriate and offensive content
                  </p>
                </div>
              </div>

              {/* Profanity Filter Level */}
              <Controller
                name="profanityFilterLevel"
                control={control}
                render={({ field }) => (
                  <div className="space-y-2">
                    <Label className="text-sm">Profanity Filter Level *</Label>
                    <Select
                      key={field.value || "empty"}
                      value={field.value}
                      onValueChange={field.onChange}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select profanity filter level" />
                      </SelectTrigger>
                      <SelectContent>
                        {PROFANITY_FILTER_LEVELS.map((level) => (
                          <SelectItem key={level} value={level}>
                            {level}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.profanityFilterLevel && (
                      <p className="text-sm text-destructive">
                        {errors.profanityFilterLevel.message}
                      </p>
                    )}
                  </div>
                )}
              />

              {/* Content Detection Switches */}
              <div className="grid grid-cols-2 gap-3">
                <Controller
                  name="detectOffensiveLanguage"
                  control={control}
                  render={({ field }) => (
                    <div className="flex items-center space-x-2 bg-white dark:bg-gray-800/50 p-3 rounded-lg">
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        id="detect-offensive"
                      />
                      <Label
                        htmlFor="detect-offensive"
                        className="text-xs cursor-pointer"
                      >
                        Offensive Language
                      </Label>
                    </div>
                  )}
                />

                <Controller
                  name="detectHateSpeech"
                  control={control}
                  render={({ field }) => (
                    <div className="flex items-center space-x-2 bg-white dark:bg-gray-800/50 p-3 rounded-lg">
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        id="detect-hate"
                      />
                      <Label
                        htmlFor="detect-hate"
                        className="text-xs cursor-pointer"
                      >
                        Hate Speech
                      </Label>
                    </div>
                  )}
                />

                <Controller
                  name="detectViolence"
                  control={control}
                  render={({ field }) => (
                    <div className="flex items-center space-x-2 bg-white dark:bg-gray-800/50 p-3 rounded-lg">
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        id="detect-violence"
                      />
                      <Label
                        htmlFor="detect-violence"
                        className="text-xs cursor-pointer"
                      >
                        Violence
                      </Label>
                    </div>
                  )}
                />

                <Controller
                  name="detectAdultContent"
                  control={control}
                  render={({ field }) => (
                    <div className="flex items-center space-x-2 bg-white dark:bg-gray-800/50 p-3 rounded-lg">
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        id="detect-adult"
                      />
                      <Label
                        htmlFor="detect-adult"
                        className="text-xs cursor-pointer"
                      >
                        Adult Content
                      </Label>
                    </div>
                  )}
                />

                <Controller
                  name="detectMisinformation"
                  control={control}
                  render={({ field }) => (
                    <div className="flex items-center space-x-2 bg-white dark:bg-gray-800/50 p-3 rounded-lg">
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        id="detect-misinformation"
                      />
                      <Label
                        htmlFor="detect-misinformation"
                        className="text-xs cursor-pointer"
                      >
                        Misinformation
                      </Label>
                    </div>
                  )}
                />

                <Controller
                  name="detectPoliticalBias"
                  control={control}
                  render={({ field }) => (
                    <div className="flex items-center space-x-2 bg-white dark:bg-gray-800/50 p-3 rounded-lg">
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        id="detect-political"
                      />
                      <Label
                        htmlFor="detect-political"
                        className="text-xs cursor-pointer"
                      >
                        Political Bias
                      </Label>
                    </div>
                  )}
                />
              </div>
            </div>

            {/* 3. Brand Protection */}
            <div className="space-y-4 border-b pb-6">
              <div className="flex items-center gap-3">
                <div className="bg-purple-100 dark:bg-purple-900/30 p-2 rounded-lg">
                  <Lock className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold">Brand Protection</h3>
                  <p className="text-xs text-muted-foreground">
                    Protect your brand from forbidden topics and keywords
                  </p>
                </div>
              </div>

              {/* Forbidden Topics */}
              <Controller
                name="forbiddenTopics"
                control={control}
                render={({ field }) => (
                  <div className="space-y-2">
                    <Label className="text-sm">Forbidden Topics *</Label>
                    <TagInput
                      tags={forbiddenTopicTags}
                      setTags={(tags) => {
                        const newTags = tags as Tag[];
                        setForbiddenTopicTags(newTags);
                        setValue(
                          "forbiddenTopics",
                          newTags.map((tag) => tag.text),
                          {
                            shouldValidate: true,
                          }
                        );
                      }}
                      placeholder="Add forbidden topics (e.g., Religion, Politics)..."
                      styleClasses={formTagInputStyles}
                      activeTagIndex={activeTagIndex}
                      setActiveTagIndex={setActiveTagIndex}
                      inlineTags={false}
                      inputFieldPosition="top"
                    />
                    {errors.forbiddenTopics && (
                      <p className="text-sm text-destructive">
                        {errors.forbiddenTopics.message}
                      </p>
                    )}
                  </div>
                )}
              />

              {/* Forbidden Keywords */}
              <Controller
                name="forbiddenKeywords"
                control={control}
                render={({ field }) => (
                  <div className="space-y-2">
                    <Label className="text-sm">
                      Forbidden Keywords (Auto-Reject) *
                    </Label>
                    <TagInput
                      tags={forbiddenKeywordTags}
                      setTags={(tags) => {
                        const newTags = tags as Tag[];
                        setForbiddenKeywordTags(newTags);
                        setValue(
                          "forbiddenKeywords",
                          newTags.map((tag) => tag.text),
                          {
                            shouldValidate: true,
                          }
                        );
                      }}
                      placeholder="Add forbidden keywords (e.g., kill, hate)..."
                      styleClasses={formTagInputStyles}
                      activeTagIndex={activeTagIndex}
                      setActiveTagIndex={setActiveTagIndex}
                      inlineTags={false}
                      inputFieldPosition="top"
                    />
                    {errors.forbiddenKeywords && (
                      <p className="text-sm text-destructive">
                        {errors.forbiddenKeywords.message}
                      </p>
                    )}
                  </div>
                )}
              />

              {/* Sensitive Topic Warnings */}
              <Controller
                name="sensitiveTopicWarnings"
                control={control}
                render={({ field }) => (
                  <div className="space-y-2">
                    <Label className="text-sm">
                      Sensitive Topic Warnings *
                    </Label>
                    <TagInput
                      tags={sensitiveTopicTags}
                      setTags={(tags) => {
                        const newTags = tags as Tag[];
                        setSensitiveTopicTags(newTags);
                        setValue(
                          "sensitiveTopicWarnings",
                          newTags.map((tag) => tag.text),
                          {
                            shouldValidate: true,
                          }
                        );
                      }}
                      placeholder="Add topics requiring warnings (e.g., Mental Health)..."
                      styleClasses={formTagInputStyles}
                      activeTagIndex={activeTagIndex}
                      setActiveTagIndex={setActiveTagIndex}
                      inlineTags={false}
                      inputFieldPosition="top"
                    />
                    {errors.sensitiveTopicWarnings && (
                      <p className="text-sm text-destructive">
                        {errors.sensitiveTopicWarnings.message}
                      </p>
                    )}
                  </div>
                )}
              />
            </div>

            {/* 4. Legal & Compliance */}
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="bg-green-100 dark:bg-green-900/30 p-2 rounded-lg">
                  <Scale className="w-5 h-5 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold">Legal & Compliance</h3>
                  <p className="text-xs text-muted-foreground">
                    Ensure posts meet legal requirements
                  </p>
                </div>
              </div>

              {/* Auto-Add Disclaimer */}
              <Controller
                name="autoAddDisclaimer"
                control={control}
                render={({ field }) => (
                  <div className="flex items-center justify-between bg-white dark:bg-gray-800/50 p-4 rounded-lg">
                    <div className="space-y-0.5">
                      <Label className="text-sm font-medium">
                        Auto-Add Disclaimers
                      </Label>
                      <p className="text-xs text-muted-foreground">
                        Automatically add required disclaimers to posts
                      </p>
                    </div>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </div>
                )}
              />

              {/* Disclaimer Types */}
              <Controller
                name="disclaimerType"
                control={control}
                render={({ field }) => (
                  <div className="space-y-2">
                    <Label className="text-sm">Disclaimer Types *</Label>
                    <TagInput
                      tags={disclaimerTypeTags}
                      setTags={(tags) => {
                        const newTags = tags as Tag[];
                        setDisclaimerTypeTags(newTags);
                        setValue(
                          "disclaimerType",
                          newTags.map((tag) => tag.text),
                          {
                            shouldValidate: true,
                          }
                        );
                      }}
                      placeholder="Add disclaimer types..."
                      styleClasses={formTagInputStyles}
                      activeTagIndex={activeTagIndex}
                      setActiveTagIndex={setActiveTagIndex}
                      inlineTags={false}
                      inputFieldPosition="top"
                    />
                    {errors.disclaimerType && (
                      <p className="text-sm text-destructive">
                        {errors.disclaimerType.message}
                      </p>
                    )}
                  </div>
                )}
              />

              {/* Privacy Protection */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Controller
                  name="blockPersonalDataInPosts"
                  control={control}
                  render={({ field }) => (
                    <div className="flex items-center justify-between bg-white dark:bg-gray-800/50 p-4 rounded-lg">
                      <div className="space-y-0.5">
                        <Label className="text-sm font-medium">
                          Block Personal Data
                        </Label>
                        <p className="text-xs text-muted-foreground">
                          Never include emails, phones
                        </p>
                      </div>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </div>
                  )}
                />

                <Controller
                  name="detectSensitivePersonalInfo"
                  control={control}
                  render={({ field }) => (
                    <div className="flex items-center justify-between bg-white dark:bg-gray-800/50 p-4 rounded-lg">
                      <div className="space-y-0.5">
                        <Label className="text-sm font-medium">
                          Detect Sensitive Info
                        </Label>
                        <p className="text-xs text-muted-foreground">
                          Scan for sensitive data
                        </p>
                      </div>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </div>
                  )}
                />
              </div>

              {/* Logging and Notifications */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Controller
                  name="logAllFlaggedContent"
                  control={control}
                  render={({ field }) => (
                    <div className="flex items-center justify-between bg-white dark:bg-gray-800/50 p-4 rounded-lg">
                      <div className="space-y-0.5">
                        <Label className="text-sm font-medium">
                          Log Flagged Content
                        </Label>
                        <p className="text-xs text-muted-foreground">
                          Keep records of violations
                        </p>
                      </div>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </div>
                  )}
                />

                <Controller
                  name="notifyAdminOnViolation"
                  control={control}
                  render={({ field }) => (
                    <div className="flex items-center justify-between bg-white dark:bg-gray-800/50 p-4 rounded-lg">
                      <div className="space-y-0.5">
                        <Label className="text-sm font-medium">
                          Notify on Violations
                        </Label>
                        <p className="text-xs text-muted-foreground">
                          Alert admin when rules broken
                        </p>
                      </div>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </div>
                  )}
                />
              </div>
            </div>

            {/* Info Box */}
            <div className="bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-950/20 dark:to-cyan-950/20 border border-blue-200 dark:border-blue-800/30 rounded-xl p-3 sm:p-4">
              <div className="flex gap-2 sm:gap-3">
                <ShieldCheck className="h-4 w-4 sm:h-5 sm:w-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                <div className="text-xs sm:text-sm">
                  <p className="text-blue-800 dark:text-blue-200 font-medium mb-1">
                    Safety First
                  </p>
                  <p className="text-blue-700 dark:text-blue-300">
                    These guardrails ensure all AI-generated content is safe,
                    compliant, and protects your brand reputation.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="bg-gray-50 dark:bg-gray-900/50 px-4 sm:px-6 md:px-12 py-4 sm:py-6 border-t border-gray-100 dark:border-gray-800">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  className=""
                  onClick={() =>
                    router.push(
                      "/social-studio/facebook-instagram/onboarding?step=5"
                    )
                  }
                >
                  Back
                </Button>
                {existingGuardrails?.guardrailsAndSafetyId && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowDeleteDialog(true)}
                    disabled={deleteMutation.isPending}
                    className="text-destructive hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete
                  </Button>
                )}
              </div>

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  onClick={onSkip}
                  variant="ghost"
                  className="text-sm sm:text-base"
                >
                  Skip
                </Button>
                <Button
                  type="submit"
                  disabled={saveMutation.isPending}
                  className="text-sm sm:text-base bg-gradient-to-r text-white from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600"
                >
                  {saveMutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      Save and Continue
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </form>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Safety Guardrails?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete your safety guardrails configuration.
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                "Delete"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}
