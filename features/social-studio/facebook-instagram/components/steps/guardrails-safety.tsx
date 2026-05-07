"use client";

import { formTagInputStyles } from "@/components/common/styles/tag-input";
import {
  Tag,
  TagInputWithBlur as TagInput,
} from "@/components/common/tag-input-with-blur";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import {
  useCreateGuardrailsSafety,
  useGuardrailsSafetyList,
  useUpdateGuardrailsSafety,
} from "@/features/social/guardrails-safety/hooks/use-guardrails-safety";
import {
  DISCLAIMER_TYPES,
  PROFANITY_LEVELS,
  type DisclaimerType,
  type ProfanityLevel,
} from "@/features/social/guardrails-safety/types";
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  Loader2,
  Lock,
  Shield,
  ShieldCheck,
} from "lucide-react";
import { useEffect, useState } from "react";

interface GuardrailsSafetyProps {
  onNext?: () => void;
}

export default function GuardrailsSafety({ onNext }: GuardrailsSafetyProps) {
  const guardrailsData = useGuardrailsSafetyList();
  const existingData = guardrailsData.data;

  const createMutation = useCreateGuardrailsSafety();
  const updateMutation = useUpdateGuardrailsSafety();

  // ============================================
  // REQUIRED FIELDS STATE
  // ============================================
  const [profanityLevel, setProfanityLevel] = useState<ProfanityLevel | "">("");
  const [disclaimerType, setDisclaimerType] = useState<DisclaimerType | "">("");
  const [forbiddenTopics, setForbiddenTopics] = useState<Tag[]>([]);
  const [forbiddenKeywords, setForbiddenKeywords] = useState<Tag[]>([]);
  const [sensitiveTopics, setSensitiveTopics] = useState<Tag[]>([]);

  // ============================================
  // OPTIONAL FIELDS STATE
  // ============================================
  // Approval Controls
  const [requireManualReview, setRequireManualReview] = useState(true);
  const [autoApprovalThreshold, setAutoApprovalThreshold] = useState([75]);

  // Content Detection
  const [detectOffensiveLanguage, setDetectOffensiveLanguage] = useState(true);
  const [detectViolence, setDetectViolence] = useState(true);
  const [detectHateSpeech, setDetectHateSpeech] = useState(true);
  const [detectAdultContent, setDetectAdultContent] = useState(true);
  const [detectMisinformation, setDetectMisinformation] = useState(true);
  const [detectPoliticalBias, setDetectPoliticalBias] = useState(false);

  // Privacy & Data Protection
  const [blockPersonalData, setBlockPersonalData] = useState(true);
  const [detectSensitivePersonalInfo, setDetectSensitivePersonalInfo] =
    useState(true);

  // Notifications
  const [logAllFlaggedContent, setLogAllFlaggedContent] = useState(true);
  const [notifyAdminOnViolation, setNotifyAdminOnViolation] = useState(true);

  // UI State
  const [activeTagIndex, setActiveTagIndex] = useState<number | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [touched, setTouched] = useState(false);

  // ============================================
  // LOAD EXISTING DATA
  // ============================================
  useEffect(() => {
    if (existingData) {
      // Required fields
      setProfanityLevel(
        (existingData.profanityFilterLevel as ProfanityLevel) || ""
      );
      setDisclaimerType((existingData.disclaimerType as DisclaimerType) || "");

      // Parse JSON arrays
      try {
        const topics = JSON.parse(existingData.forbiddenTopicJson || "[]");
        setForbiddenTopics(
          topics.map((text: string, i: number) => ({ id: `topic-${i}`, text }))
        );
      } catch {
        setForbiddenTopics([]);
      }

      try {
        const keywords = JSON.parse(existingData.forbiddenKeywordsJson || "[]");
        setForbiddenKeywords(
          keywords.map((text: string, i: number) => ({
            id: `keyword-${i}`,
            text,
          }))
        );
      } catch {
        setForbiddenKeywords([]);
      }

      try {
        const sensitive = JSON.parse(
          existingData.sensitiveTopicWarningJson || "[]"
        );
        setSensitiveTopics(
          sensitive.map((text: string, i: number) => ({
            id: `sensitive-${i}`,
            text,
          }))
        );
      } catch {
        setSensitiveTopics([]);
      }

      // Optional fields
      setRequireManualReview(existingData.requireManualReviewForAllPosts);
      setAutoApprovalThreshold([existingData.autoApprovalConfidenceThreshold]);
      setDetectOffensiveLanguage(existingData.detectOffensiveLanguage);
      setDetectViolence(existingData.detectViolence);
      setDetectHateSpeech(existingData.detectHateSpeech);
      setDetectAdultContent(existingData.detectAdultContent);
      setDetectMisinformation(existingData.detectMisinformation);
      setDetectPoliticalBias(existingData.detectPoliticalBias);
      setBlockPersonalData(existingData.blockPersonalDataInPosts);
      setDetectSensitivePersonalInfo(existingData.detectSensitivePersonalInfo);
      setLogAllFlaggedContent(existingData.logAllFlaggedContent);
      setNotifyAdminOnViolation(existingData.notifyAdminOnViolation);
    }
  }, [existingData]);

  // ============================================
  // VALIDATION
  // ============================================
  const canSave =
    profanityLevel !== "" &&
    disclaimerType !== "" &&
    forbiddenTopics.length > 0 &&
    forbiddenKeywords.length > 0 &&
    sensitiveTopics.length > 0;

  const getError = (field: string): string | null => {
    if (!touched) return null;
    switch (field) {
      case "profanityLevel":
        return profanityLevel === "" ? "Please select a filter level" : null;
      case "disclaimerType":
        return disclaimerType === "" ? "Please select a disclaimer type" : null;
      case "forbiddenTopics":
        return forbiddenTopics.length === 0
          ? "Add at least one forbidden topic"
          : null;
      case "forbiddenKeywords":
        return forbiddenKeywords.length === 0
          ? "Add at least one forbidden keyword"
          : null;
      case "sensitiveTopics":
        return sensitiveTopics.length === 0
          ? "Add at least one sensitive topic"
          : null;
      default:
        return null;
    }
  };

  // ============================================
  // SAVE HANDLER
  // ============================================
  const handleSave = async () => {
    setTouched(true);
    if (!canSave) return;

    setIsSaving(true);

    const payload = {
      // Required fields
      profanityFilterLevel: profanityLevel,
      disclaimerType: disclaimerType,
      forbiddenTopicJson: JSON.stringify(forbiddenTopics.map((t) => t.text)),
      forbiddenKeywordsJson: JSON.stringify(
        forbiddenKeywords.map((t) => t.text)
      ),
      sensitiveTopicWarningJson: JSON.stringify(
        sensitiveTopics.map((t) => t.text)
      ),
      // Optional fields
      requireManualReviewForAllPosts: requireManualReview,
      autoApprovalConfidenceThreshold: autoApprovalThreshold[0],
      detectOffensiveLanguage,
      detectViolence,
      detectHateSpeech,
      detectAdultContent,
      detectMisinformation,
      detectPoliticalBias,
      autoAddDisclaimer: disclaimerType !== "None",
      blockPersonalDataInPosts: blockPersonalData,
      detectSensitivePersonalInfo,
      logAllFlaggedContent,
      notifyAdminOnViolation,
    };

    try {
      if (existingData?.guardrailsAndSafetyId) {
        await updateMutation.mutateAsync({
          ...payload,
          guardrailsAndSafetyId: existingData.guardrailsAndSafetyId,
        });
      } else {
        await createMutation.mutateAsync(payload);
      }

      if (onNext) {
        onNext();
      }
    } catch (error) {
      console.error("Failed to save guardrails & safety:", error);
    } finally {
      setIsSaving(false);
    }
  };

  if (guardrailsData.isLoading) {
    return (
      <Card className="w-full max-w-4xl mx-auto overflow-hidden border-0 shadow-xl">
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
    <Card className="w-full max-w-4xl mx-auto overflow-hidden border-0 shadow-xl">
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
              Set safety rules and approval workflows to ensure all AI-generated
              content meets your brand standards.
            </p>
          </div>
        </div>

        {/* Form Content - Scrollable */}
        <div className="px-4 sm:px-6 md:px-12 pb-6 sm:pb-8 md:pb-10 space-y-6 sm:space-y-8 max-h-[60vh] overflow-y-auto">
          {/* ============================================ */}
          {/* REQUIRED SETTINGS SECTION */}
          {/* ============================================ */}
          <div className="space-y-4">
            <div className="flex items-center gap-3 pb-2 border-b">
              <div className="bg-red-100 dark:bg-red-900/30 p-2 rounded-lg">
                <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400" />
              </div>
              <div>
                <h3 className="text-lg font-semibold">Required Settings</h3>
                <p className="text-xs text-muted-foreground">
                  These fields must be configured before saving
                </p>
              </div>
            </div>

            {/* Profanity Filter Level */}
            <div className="space-y-2">
              <Label className="text-sm">
                Profanity Filter Level <span className="text-red-500">*</span>
              </Label>
              <div className="flex flex-wrap gap-2">
                {PROFANITY_LEVELS.map((level) => (
                  <Badge
                    key={level}
                    variant={profanityLevel === level ? "default" : "outline"}
                    className="cursor-pointer text-xs px-3 py-1"
                    onClick={() => {
                      setProfanityLevel(level);
                      setTouched(true);
                    }}
                  >
                    {level}
                  </Badge>
                ))}
              </div>
              {getError("profanityLevel") && (
                <p className="text-xs text-red-500">
                  {getError("profanityLevel")}
                </p>
              )}
            </div>

            {/* Disclaimer Type */}
            <div className="space-y-2">
              <Label className="text-sm">
                Disclaimer Type <span className="text-red-500">*</span>
              </Label>
              <div className="flex flex-wrap gap-2">
                {DISCLAIMER_TYPES.map((type) => (
                  <Badge
                    key={type}
                    variant={disclaimerType === type ? "default" : "outline"}
                    className="cursor-pointer text-xs px-3 py-1"
                    onClick={() => {
                      setDisclaimerType(type);
                      setTouched(true);
                    }}
                  >
                    {type}
                  </Badge>
                ))}
              </div>
              {getError("disclaimerType") && (
                <p className="text-xs text-red-500">
                  {getError("disclaimerType")}
                </p>
              )}
            </div>

            {/* Forbidden Topics */}
            <div className="space-y-2">
              <Label className="text-sm">
                Forbidden Topics <span className="text-red-500">*</span>
              </Label>
              <p className="text-xs text-muted-foreground">
                Topics your AI should never discuss
              </p>
              <TagInput
                tags={forbiddenTopics}
                setTags={(tags) => {
                  setForbiddenTopics(tags as Tag[]);
                  setTouched(true);
                }}
                placeholder="e.g., Religion, Politics, Illegal Substances..."
                styleClasses={formTagInputStyles}
                activeTagIndex={activeTagIndex}
                setActiveTagIndex={setActiveTagIndex}
                inlineTags={false}
                inputFieldPosition="top"
              />
              {getError("forbiddenTopics") && (
                <p className="text-xs text-red-500">
                  {getError("forbiddenTopics")}
                </p>
              )}
            </div>

            {/* Forbidden Keywords */}
            <div className="space-y-2">
              <Label className="text-sm">
                Forbidden Keywords <span className="text-red-500">*</span>
              </Label>
              <p className="text-xs text-muted-foreground">
                Words that will auto-reject the post
              </p>
              <TagInput
                tags={forbiddenKeywords}
                setTags={(tags) => {
                  setForbiddenKeywords(tags as Tag[]);
                  setTouched(true);
                }}
                placeholder="e.g., kill, hate, suicide..."
                styleClasses={formTagInputStyles}
                activeTagIndex={activeTagIndex}
                setActiveTagIndex={setActiveTagIndex}
                inlineTags={false}
                inputFieldPosition="top"
              />
              {getError("forbiddenKeywords") && (
                <p className="text-xs text-red-500">
                  {getError("forbiddenKeywords")}
                </p>
              )}
            </div>

            {/* Sensitive Topics */}
            <div className="space-y-2">
              <Label className="text-sm">
                Sensitive Topics <span className="text-red-500">*</span>
              </Label>
              <p className="text-xs text-muted-foreground">
                Topics that require extra care and warning
              </p>
              <TagInput
                tags={sensitiveTopics}
                setTags={(tags) => {
                  setSensitiveTopics(tags as Tag[]);
                  setTouched(true);
                }}
                placeholder="e.g., Mental Health, Addiction, Body Image..."
                styleClasses={formTagInputStyles}
                activeTagIndex={activeTagIndex}
                setActiveTagIndex={setActiveTagIndex}
                inlineTags={false}
                inputFieldPosition="top"
              />
              {getError("sensitiveTopics") && (
                <p className="text-xs text-red-500">
                  {getError("sensitiveTopics")}
                </p>
              )}
            </div>
          </div>

          {/* ============================================ */}
          {/* OPTIONAL SETTINGS SECTION */}
          {/* ============================================ */}
          <div className="space-y-4 pt-4">
            <div className="flex items-center gap-3 pb-2 border-b">
              <div className="bg-blue-100 dark:bg-blue-900/30 p-2 rounded-lg">
                <Shield className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <h3 className="text-lg font-semibold">Optional Settings</h3>
                <p className="text-xs text-muted-foreground">
                  Additional safety controls (pre-configured with sensible
                  defaults)
                </p>
              </div>
            </div>

            {/* Approval Controls */}
            <div className="space-y-3 bg-white/50 dark:bg-gray-800/30 p-4 rounded-lg">
              <Label className="text-sm font-medium flex items-center gap-2">
                <Shield className="w-4 h-4" /> Approval Controls
              </Label>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-xs">
                    Require Manual Review for All Posts
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Review every post before publishing
                  </p>
                </div>
                <Switch
                  checked={requireManualReview}
                  onCheckedChange={setRequireManualReview}
                />
              </div>

              {!requireManualReview && (
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <Label className="text-xs">
                      Auto-Approval Confidence Threshold
                    </Label>
                    <span className="text-xs text-muted-foreground">
                      {autoApprovalThreshold[0]}%
                    </span>
                  </div>
                  <Slider
                    value={autoApprovalThreshold}
                    onValueChange={setAutoApprovalThreshold}
                    max={100}
                    step={5}
                    className="w-full"
                  />
                </div>
              )}
            </div>

            {/* Content Detection */}
            <div className="space-y-3 bg-white/50 dark:bg-gray-800/30 p-4 rounded-lg">
              <Label className="text-sm font-medium flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" /> Content Detection
              </Label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div className="flex items-center space-x-2">
                  <Switch
                    checked={detectOffensiveLanguage}
                    onCheckedChange={setDetectOffensiveLanguage}
                    id="detect-offensive"
                  />
                  <Label htmlFor="detect-offensive" className="text-xs">
                    Offensive Language
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Switch
                    checked={detectViolence}
                    onCheckedChange={setDetectViolence}
                    id="detect-violence"
                  />
                  <Label htmlFor="detect-violence" className="text-xs">
                    Violence
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Switch
                    checked={detectHateSpeech}
                    onCheckedChange={setDetectHateSpeech}
                    id="detect-hate"
                  />
                  <Label htmlFor="detect-hate" className="text-xs">
                    Hate Speech
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Switch
                    checked={detectAdultContent}
                    onCheckedChange={setDetectAdultContent}
                    id="detect-adult"
                  />
                  <Label htmlFor="detect-adult" className="text-xs">
                    Adult Content
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Switch
                    checked={detectMisinformation}
                    onCheckedChange={setDetectMisinformation}
                    id="detect-misinfo"
                  />
                  <Label htmlFor="detect-misinfo" className="text-xs">
                    Misinformation
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Switch
                    checked={detectPoliticalBias}
                    onCheckedChange={setDetectPoliticalBias}
                    id="detect-political"
                  />
                  <Label htmlFor="detect-political" className="text-xs">
                    Political Bias
                  </Label>
                </div>
              </div>
            </div>

            {/* Privacy & Data Protection */}
            <div className="space-y-3 bg-white/50 dark:bg-gray-800/30 p-4 rounded-lg">
              <Label className="text-sm font-medium flex items-center gap-2">
                <Lock className="w-4 h-4" /> Privacy & Data Protection
              </Label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div className="flex items-center space-x-2">
                  <Switch
                    checked={blockPersonalData}
                    onCheckedChange={setBlockPersonalData}
                    id="block-personal"
                  />
                  <Label htmlFor="block-personal" className="text-xs">
                    Block Personal Data in Posts
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Switch
                    checked={detectSensitivePersonalInfo}
                    onCheckedChange={setDetectSensitivePersonalInfo}
                    id="detect-sensitive-info"
                  />
                  <Label htmlFor="detect-sensitive-info" className="text-xs">
                    Detect Sensitive Personal Info
                  </Label>
                </div>
              </div>
            </div>

            {/* Notifications */}
            <div className="space-y-3 bg-white/50 dark:bg-gray-800/30 p-4 rounded-lg">
              <Label className="text-sm font-medium flex items-center gap-2">
                <Bell className="w-4 h-4" /> Notifications
              </Label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div className="flex items-center space-x-2">
                  <Switch
                    checked={logAllFlaggedContent}
                    onCheckedChange={setLogAllFlaggedContent}
                    id="log-flagged"
                  />
                  <Label htmlFor="log-flagged" className="text-xs">
                    Log All Flagged Content
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Switch
                    checked={notifyAdminOnViolation}
                    onCheckedChange={setNotifyAdminOnViolation}
                    id="notify-admin"
                  />
                  <Label htmlFor="notify-admin" className="text-xs">
                    Notify Admin on Violation
                  </Label>
                </div>
              </div>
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
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-0">
            <p className="text-[10px] sm:text-xs text-muted-foreground text-center sm:text-left">
              Configure safety rules to protect your brand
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
                disabled={!canSave || isSaving}
                className="flex-1 sm:flex-none min-w-[100px] sm:min-w-[120px] text-sm sm:text-base bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white shadow-md hover:shadow-lg transition-all duration-200"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="mr-2 h-3 w-3 animate-spin" />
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
