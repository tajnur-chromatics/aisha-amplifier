"use client";

import { formTagInputStyles } from "@/components/common/styles/tag-input";
import {
  Tag,
  TagInputWithBlur as TagInput,
} from "@/components/common/tag-input-with-blur";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  Loader2,
  Lock,
  Save,
  Shield,
  ShieldCheck,
} from "lucide-react";
import { useEffect, useState } from "react";

// Guardrails & Safety imports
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
import { useRouter } from "next/navigation";

interface GuardrailsSafetyFormProps {
  mode?: "onboarding" | "settings";
  onSave?: () => void;
  showSaveButton?: boolean;
}

export default function GuardrailsSafetyForm({
  mode = "settings",
  onSave,
  showSaveButton = true,
}: GuardrailsSafetyFormProps) {
  const router = useRouter();
  // Data fetching
  const guardrailsData = useGuardrailsSafetyList();
  const existingGuardrails = guardrailsData.data;
  const createGuardrailsMutation = useCreateGuardrailsSafety();
  const updateGuardrailsMutation = useUpdateGuardrailsSafety();

  // State - Content Safety Fields (all optional)
  const [profanityLevel, setProfanityLevel] = useState<ProfanityLevel | "">("");
  const [disclaimerType, setDisclaimerType] = useState<DisclaimerType | "">("");
  const [forbiddenTopics, setForbiddenTopics] = useState<Tag[]>([]);
  const [forbiddenKeywords, setForbiddenKeywords] = useState<Tag[]>([]);
  const [sensitiveTopics, setSensitiveTopics] = useState<Tag[]>([]);

  // State - Additional Safety Fields
  const [requireManualReview, setRequireManualReview] = useState(true);
  const [autoApprovalThreshold, setAutoApprovalThreshold] = useState([75]);
  const [detectOffensiveLanguage, setDetectOffensiveLanguage] = useState(true);
  const [detectViolence, setDetectViolence] = useState(true);
  const [detectHateSpeech, setDetectHateSpeech] = useState(true);
  const [detectAdultContent, setDetectAdultContent] = useState(true);
  const [detectMisinformation, setDetectMisinformation] = useState(true);
  const [detectPoliticalBias, setDetectPoliticalBias] = useState(false);
  const [blockPersonalData, setBlockPersonalData] = useState(true);
  const [detectSensitivePersonalInfo, setDetectSensitivePersonalInfo] =
    useState(true);
  const [logAllFlaggedContent, setLogAllFlaggedContent] = useState(true);
  const [notifyAdminOnViolation, setNotifyAdminOnViolation] = useState(true);

  // UI State
  const [isSavingGuardrails, setIsSavingGuardrails] = useState(false);
  const [guardrailsSaved, setGuardrailsSaved] = useState(false);
  const [activeTagIndex, setActiveTagIndex] = useState<number | null>(null);

  // Load existing data
  useEffect(() => {
    if (existingGuardrails) {
      setProfanityLevel(
        (existingGuardrails.profanityFilterLevel as ProfanityLevel) || ""
      );
      setDisclaimerType(
        (existingGuardrails.disclaimerType as DisclaimerType) || ""
      );

      try {
        const topics = JSON.parse(
          existingGuardrails.forbiddenTopicJson || "[]"
        );
        setForbiddenTopics(
          topics.map((text: string, i: number) => ({ id: `topic-${i}`, text }))
        );
      } catch {
        setForbiddenTopics([]);
      }

      try {
        const keywords = JSON.parse(
          existingGuardrails.forbiddenKeywordsJson || "[]"
        );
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
          existingGuardrails.sensitiveTopicWarningJson || "[]"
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

      setRequireManualReview(existingGuardrails.requireManualReviewForAllPosts);
      setAutoApprovalThreshold([
        existingGuardrails.autoApprovalConfidenceThreshold,
      ]);
      setDetectOffensiveLanguage(existingGuardrails.detectOffensiveLanguage);
      setDetectViolence(existingGuardrails.detectViolence);
      setDetectHateSpeech(existingGuardrails.detectHateSpeech);
      setDetectAdultContent(existingGuardrails.detectAdultContent);
      setDetectMisinformation(existingGuardrails.detectMisinformation);
      setDetectPoliticalBias(existingGuardrails.detectPoliticalBias);
      setBlockPersonalData(existingGuardrails.blockPersonalDataInPosts);
      setDetectSensitivePersonalInfo(
        existingGuardrails.detectSensitivePersonalInfo
      );
      setLogAllFlaggedContent(existingGuardrails.logAllFlaggedContent);
      setNotifyAdminOnViolation(existingGuardrails.notifyAdminOnViolation);
    }
  }, [existingGuardrails]);

  // All fields are optional now
  const canSaveGuardrails = true;

  // Handler
  const handleSaveGuardrails = async () => {
    setIsSavingGuardrails(true);
    setGuardrailsSaved(false);

    // Send empty arrays "[]" when fields are empty
    const payload = {
      profanityFilterLevel: profanityLevel || "",
      disclaimerType: disclaimerType || "[]",
      forbiddenTopicJson: forbiddenTopics.length > 0
        ? JSON.stringify(forbiddenTopics.map((t) => t.text))
        : "[]",
      forbiddenKeywordsJson: forbiddenKeywords.length > 0
        ? JSON.stringify(forbiddenKeywords.map((t) => t.text))
        : "[]",
      sensitiveTopicWarningJson: sensitiveTopics.length > 0
        ? JSON.stringify(sensitiveTopics.map((t) => t.text))
        : "[]",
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
      if (existingGuardrails?.guardrailsAndSafetyId) {
        await updateGuardrailsMutation.mutateAsync({
          ...payload,
          guardrailsAndSafetyId: existingGuardrails.guardrailsAndSafetyId,
        });
      } else {
        await createGuardrailsMutation.mutateAsync(payload);
      }

      if (mode === "settings") {
        setGuardrailsSaved(true);
        setTimeout(() => setGuardrailsSaved(false), 3000);
      }

      if (onSave) {
        onSave();
      }

      setTimeout(() => {
        router.push("/dashboard");
      }, 1000);
    } catch (error) {
      console.error("Failed to save guardrails & safety:", error);
    } finally {
      setIsSavingGuardrails(false);
    }
  };

  // Loading state
  if (guardrailsData.isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-12 space-y-4">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">Loading...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* CONTENT SAFETY SETTINGS SECTION */}
      <div className="space-y-4">
        <div className="flex items-center gap-3 pb-2 border-b">
          <div className="bg-blue-100 dark:bg-blue-900/30 p-2 rounded-lg">
            <Shield className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <h4
              className={
                mode === "onboarding"
                  ? "text-lg font-semibold"
                  : "text-base font-semibold"
              }
            >
              Content Safety Settings
            </h4>
            <p className="text-xs text-muted-foreground">
              Configure content filtering and safety preferences
            </p>
          </div>
        </div>

        {/* Profanity Filter Level */}
        <div className="space-y-2">
          <Label className="text-sm">Profanity Filter Level</Label>
          <div className="flex flex-wrap gap-2">
            {PROFANITY_LEVELS.map((level) => (
              <Badge
                key={level}
                variant={profanityLevel === level ? "default" : "outline"}
                className="cursor-pointer text-xs px-3 py-1"
                onClick={() => {
                  setProfanityLevel(level);
                  setGuardrailsSaved(false);
                }}
              >
                {level}
              </Badge>
            ))}
          </div>
        </div>

        {/* Disclaimer Type */}
        <div className="space-y-2">
          <Label className="text-sm">Disclaimer Type</Label>
          <div className="flex flex-wrap gap-2">
            {DISCLAIMER_TYPES.map((type) => (
              <Badge
                key={type}
                variant={disclaimerType === type ? "default" : "outline"}
                className="cursor-pointer text-xs px-3 py-1"
                onClick={() => {
                  setDisclaimerType(type);
                  setGuardrailsSaved(false);
                }}
              >
                {type}
              </Badge>
            ))}
          </div>
        </div>

        {/* Forbidden Topics */}
        <div className="space-y-2">
          <Label className="text-sm">Forbidden Topics</Label>
          <p className="text-xs text-muted-foreground">
            Topics your AI should never discuss
          </p>
          <TagInput
            tags={forbiddenTopics}
            setTags={(tags) => {
              setForbiddenTopics(tags as Tag[]);
              setGuardrailsSaved(false);
            }}
            placeholder="e.g., Religion, Politics, Illegal Substances..."
            styleClasses={formTagInputStyles}
            activeTagIndex={activeTagIndex}
            setActiveTagIndex={setActiveTagIndex}
            inlineTags={false}
            inputFieldPosition="top"
          />
        </div>

        {/* Forbidden Keywords */}
        <div className="space-y-2">
          <Label className="text-sm">Forbidden Keywords</Label>
          <p className="text-xs text-muted-foreground">
            Words that will auto-reject the post
          </p>
          <TagInput
            tags={forbiddenKeywords}
            setTags={(tags) => {
              setForbiddenKeywords(tags as Tag[]);
              setGuardrailsSaved(false);
            }}
            placeholder="e.g., kill, hate, suicide..."
            styleClasses={formTagInputStyles}
            activeTagIndex={activeTagIndex}
            setActiveTagIndex={setActiveTagIndex}
            inlineTags={false}
            inputFieldPosition="top"
          />
        </div>

        {/* Sensitive Topics */}
        <div className="space-y-2">
          <Label className="text-sm">Sensitive Topics</Label>
          <p className="text-xs text-muted-foreground">
            Topics that require extra care and warning
          </p>
          <TagInput
            tags={sensitiveTopics}
            setTags={(tags) => {
              setSensitiveTopics(tags as Tag[]);
              setGuardrailsSaved(false);
            }}
            placeholder="e.g., Mental Health, Addiction, Body Image..."
            styleClasses={formTagInputStyles}
            activeTagIndex={activeTagIndex}
            setActiveTagIndex={setActiveTagIndex}
            inlineTags={false}
            inputFieldPosition="top"
          />
        </div>
      </div>

      {/* OPTIONAL SETTINGS SECTION */}
      <div className="space-y-4 pt-4">
        <div className="flex items-center gap-3 pb-2 border-b">
          <div className="bg-blue-100 dark:bg-blue-900/30 p-2 rounded-lg">
            <Shield className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <h4
              className={
                mode === "onboarding"
                  ? "text-lg font-semibold"
                  : "text-base font-semibold"
              }
            >
              Optional Settings
            </h4>
            <p className="text-xs text-muted-foreground">
              Additional safety controls (pre-configured with sensible defaults)
            </p>
          </div>
        </div>

        {/* Approval Controls */}
        <div className="space-y-3 bg-[#FFFFFF40] dark:bg-[#FFFFFF0A] p-4 rounded-lg">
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
              onCheckedChange={(val) => {
                setRequireManualReview(val);
                setGuardrailsSaved(false);
              }}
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
                onValueChange={(val) => {
                  setAutoApprovalThreshold(val);
                  setGuardrailsSaved(false);
                }}
                max={100}
                step={5}
              />
            </div>
          )}
        </div>

        {/* Content Detection */}
        <div className="space-y-3 bg-[#FFFFFF40] dark:bg-[#FFFFFF0A] p-4 rounded-lg">
          <Label className="text-sm font-medium flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" /> Content Detection
          </Label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div className="flex items-center space-x-2">
              <Switch
                checked={detectOffensiveLanguage}
                onCheckedChange={(val) => {
                  setDetectOffensiveLanguage(val);
                  setGuardrailsSaved(false);
                }}
                id="detect-offensive"
              />
              <Label htmlFor="detect-offensive" className="text-xs">
                Offensive Language
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <Switch
                checked={detectViolence}
                onCheckedChange={(val) => {
                  setDetectViolence(val);
                  setGuardrailsSaved(false);
                }}
                id="detect-violence"
              />
              <Label htmlFor="detect-violence" className="text-xs">
                Violence
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <Switch
                checked={detectHateSpeech}
                onCheckedChange={(val) => {
                  setDetectHateSpeech(val);
                  setGuardrailsSaved(false);
                }}
                id="detect-hate"
              />
              <Label htmlFor="detect-hate" className="text-xs">
                Hate Speech
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <Switch
                checked={detectAdultContent}
                onCheckedChange={(val) => {
                  setDetectAdultContent(val);
                  setGuardrailsSaved(false);
                }}
                id="detect-adult"
              />
              <Label htmlFor="detect-adult" className="text-xs">
                Adult Content
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <Switch
                checked={detectMisinformation}
                onCheckedChange={(val) => {
                  setDetectMisinformation(val);
                  setGuardrailsSaved(false);
                }}
                id="detect-misinfo"
              />
              <Label htmlFor="detect-misinfo" className="text-xs">
                Misinformation
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <Switch
                checked={detectPoliticalBias}
                onCheckedChange={(val) => {
                  setDetectPoliticalBias(val);
                  setGuardrailsSaved(false);
                }}
                id="detect-political"
              />
              <Label htmlFor="detect-political" className="text-xs">
                Political Bias
              </Label>
            </div>
          </div>
        </div>

        {/* Privacy & Data Protection */}
        <div className="space-y-3 bg-[#FFFFFF40] dark:bg-[#FFFFFF0A] p-4 rounded-lg">
          <Label className="text-sm font-medium flex items-center gap-2">
            <Lock className="w-4 h-4" /> Privacy & Data Protection
          </Label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div className="flex items-center space-x-2">
              <Switch
                checked={blockPersonalData}
                onCheckedChange={(val) => {
                  setBlockPersonalData(val);
                  setGuardrailsSaved(false);
                }}
                id="block-personal"
              />
              <Label htmlFor="block-personal" className="text-xs">
                Block Personal Data in Posts
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <Switch
                checked={detectSensitivePersonalInfo}
                onCheckedChange={(val) => {
                  setDetectSensitivePersonalInfo(val);
                  setGuardrailsSaved(false);
                }}
                id="detect-sensitive-info"
              />
              <Label htmlFor="detect-sensitive-info" className="text-xs">
                Detect Sensitive Personal Info
              </Label>
            </div>
          </div>
        </div>

        {/* Notifications */}
        <div className="space-y-3 bg-[#FFFFFF40] dark:bg-[#FFFFFF0A] p-4 rounded-lg">
          <Label className="text-sm font-medium flex items-center gap-2">
            <Bell className="w-4 h-4" /> Notifications
          </Label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div className="flex items-center space-x-2">
              <Switch
                checked={logAllFlaggedContent}
                onCheckedChange={(val) => {
                  setLogAllFlaggedContent(val);
                  setGuardrailsSaved(false);
                }}
                id="log-flagged"
              />
              <Label htmlFor="log-flagged" className="text-xs">
                Log All Flagged Content
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <Switch
                checked={notifyAdminOnViolation}
                onCheckedChange={(val) => {
                  setNotifyAdminOnViolation(val);
                  setGuardrailsSaved(false);
                }}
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

      {/* Save Button */}
      {showSaveButton && (
        <div className={mode === "settings" ? "flex justify-end pt-4" : ""}>
          <Button
            type="button"
            onClick={handleSaveGuardrails}
            disabled={!canSaveGuardrails || isSavingGuardrails}
            className={
              mode === "onboarding"
                ? "w-full mt-5"
                : " text-white"
            }
          >
            {isSavingGuardrails ? (
              <>
                <Loader2 className="mr-2 h-3 w-3 sm:h-4 sm:w-4 animate-spin" />
                Saving...
              </>
            ) : guardrailsSaved && mode === "settings" ? (
              <>
                <CheckCircle2 className="mr-2 h-4 w-4" />
                Saved
              </>
            ) : mode === "onboarding" ? (
              <>
                <Save className="mr-2 h-4 w-4" />
                Save Settings
              </>
            ) : (
              "Save Guardrails"
            )}
          </Button>
        </div>
      )}
    </div>
  );
}
