"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import {
  Loader2,
  Hash,
  Wand2,
  CheckCircle2,
  Save,
} from "lucide-react";
import { TagInputWithBlur as TagInput, Tag } from "@/components/common/tag-input-with-blur";
import { formTagInputStyles } from "@/components/common/styles/tag-input";

// Customization Preference imports (correct API)
import {
  useCustomizationPreference,
  useSaveCustomizationPreference,
} from "@/features/social/customization-preference/hooks/use-customization-preference";
import {
  parseJsonArray,
  stringifyArray,
} from "@/features/social/customization-preference/services/customization-preference.service";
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

// Constants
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
const HASHTAG_MIXES: HashtagMix[] = [
  "Branded",
  "Trending",
  "Niche",
  "Location",
];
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

interface PromptCustomizationFormProps {
  mode?: "onboarding" | "settings";
  onSave?: () => void;
  showSaveButton?: boolean;
}

export default function PromptCustomizationForm({
  mode = "settings",
  onSave,
  showSaveButton = true,
}: PromptCustomizationFormProps) {
  // Data fetching - using CustomizationPreference API
  const { data: existingPreference, isLoading } = useCustomizationPreference();
  const saveMutation = useSaveCustomizationPreference();

  // State
  const [brandPersonalities, setBrandPersonalities] = useState<
    BrandPersonality[]
  >([]);
  const [formalityLevel, setFormalityLevel] = useState([50]);
  const [technicalLevel, setTechnicalLevel] = useState([50]);
  const [narrativeLevel, setNarrativeLevel] = useState([50]);
  const [wordsToUse, setWordsToUse] = useState<Tag[]>([]);
  const [wordsToAvoid, setWordsToAvoid] = useState<Tag[]>([]);
  const [coreThemes, setCoreThemes] = useState<Tag[]>([]);
  const [ctaTypes, setCtaTypes] = useState<CTAType[]>(["LearnMore"]);
  const [ctaStyle, setCtaStyle] = useState<CTAStyle>("Direct");
  const [postLength, setPostLength] = useState<PostLength>("Medium");
  const [hashtagPlacement, setHashtagPlacement] =
    useState<HashtagPlacement>("EndOfPost");
  const [hashtagMixes, setHashtagMixes] = useState<HashtagMix[]>(["Branded"]);
  const [minHashtags, setMinHashtags] = useState([3]);
  const [maxHashtags, setMaxHashtags] = useState([10]);
  const [emojiFrequency, setEmojiFrequency] =
    useState<EmojiFrequency>("Moderate");
  const [hookTypes, setHookTypes] = useState<HookType[]>(["Question"]);
  const [activeTagIndex, setActiveTagIndex] = useState<number | null>(null);
  const [isSavingPrompts, setIsSavingPrompts] = useState(false);
  const [promptsSaved, setPromptsSaved] = useState(false);

  // Load existing data from CustomizationPreference API
  useEffect(() => {
    if (existingPreference) {
      const data = existingPreference;
      // Map voiceTone to brand personalities (simplified mapping)
      if (data.voiceTone) {
        const voiceToneMap: Record<string, BrandPersonality> = {
          "Friendly": "Fun",
          "Professional": "Expert",
          "Inspirational": "Bold",
          "Bold": "Bold",
        };
        const mapped = voiceToneMap[data.voiceTone];
        if (mapped) setBrandPersonalities([mapped]);
      }
      // Map formalityLevel string to slider value
      const formalityMap: Record<string, number> = { "Informal": 25, "Neutral": 50, "Formal": 75 };
      setFormalityLevel([formalityMap[data.formalityLevel] || 50]);
      // Map technicalLevel string to slider value
      const technicalMap: Record<string, number> = { "Simple": 25, "Intermediate": 50, "Advanced": 75 };
      setTechnicalLevel([technicalMap[data.technicalLevel] || 50]);
      // Map narrativeStyle string to slider value
      const narrativeMap: Record<string, number> = { "Direct": 25, "Conversational": 50, "Story-driven": 75, "Analytical": 50 };
      setNarrativeLevel([narrativeMap[data.narrativeStyle] || 50]);
      // Parse JSON arrays for words
      const wordsToUseArr = parseJsonArray(data.wordsEncouragedToUseJson || "[]");
      setWordsToUse(wordsToUseArr.map((text: string, i: number) => ({ id: `use-${i}`, text })));
      const wordsToAvoidArr = parseJsonArray(data.wordsToAvoidJson || "[]");
      setWordsToAvoid(wordsToAvoidArr.map((text: string, i: number) => ({ id: `avoid-${i}`, text })));
      // Map CTA style
      if (data.ctaStyle) {
        const ctaStyleMap: Record<string, CTAStyle> = {
          "Soft": "Soft",
          "Direct": "Direct",
          "Question-based": "Question",
          "Urgent": "Urgency",
        };
        setCtaStyle(ctaStyleMap[data.ctaStyle] || "Direct");
      }
      // Map post length
      if (data.preferredPostLength) {
        setPostLength(data.preferredPostLength as PostLength);
      }
      // Map hashtag settings
      setMinHashtags([data.hashtagMinCount || 3]);
      setMaxHashtags([data.hashtagMaxCount || 10]);
      // Parse hashtag mix from comma-separated string
      if (data.hashtagMix) {
        const mixes = data.hashtagMix.split(",").map((m: string) => m.trim()) as HashtagMix[];
        setHashtagMixes(mixes.filter((m: string) => HASHTAG_MIXES.includes(m as HashtagMix)));
      }
      // Map emoji usage
      if (data.emojiUsage) {
        setEmojiFrequency(data.emojiUsage as EmojiFrequency);
      }
      // Map hook type
      if (data.hookType) {
        setHookTypes([data.hookType as HookType]);
      }
    }
  }, [existingPreference]);

  // Handlers
  const toggleBrandPersonality = (personality: BrandPersonality) => {
    setBrandPersonalities((prev) =>
      prev.includes(personality)
        ? prev.filter((p) => p !== personality)
        : prev.length < 5
        ? [...prev, personality]
        : prev
    );
    setPromptsSaved(false);
  };

  const toggleCTAType = (type: CTAType) => {
    setCtaTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    );
    setPromptsSaved(false);
  };

  const toggleHashtagMix = (mix: HashtagMix) => {
    setHashtagMixes((prev) =>
      prev.includes(mix) ? prev.filter((m) => m !== mix) : [...prev, mix]
    );
    setPromptsSaved(false);
  };

  const toggleHookType = (type: HookType) => {
    setHookTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    );
    setPromptsSaved(false);
  };

  const handleSavePrompts = async () => {
    setIsSavingPrompts(true);
    setPromptsSaved(false);

    // Map slider values back to API string values
    const getFormalityLevel = (val: number) => {
      if (val <= 33) return "Informal";
      if (val <= 66) return "Neutral";
      return "Formal";
    };
    const getTechnicalLevel = (val: number) => {
      if (val <= 33) return "Simple";
      if (val <= 66) return "Intermediate";
      return "Advanced";
    };
    const getNarrativeStyle = (val: number) => {
      if (val <= 33) return "Direct";
      if (val <= 66) return "Conversational";
      return "Story-driven";
    };
    // Map brand personality to voice tone
    const getVoiceTone = () => {
      if (brandPersonalities.includes("Fun")) return "Friendly";
      if (brandPersonalities.includes("Expert") || brandPersonalities.includes("Trustworthy")) return "Professional";
      if (brandPersonalities.includes("Bold")) return "Bold";
      if (brandPersonalities.includes("Empathetic")) return "Inspirational";
      return "Friendly";
    };
    // Map CTA style back to API format
    const getCtaStyle = () => {
      const map: Record<CTAStyle, string> = {
        "Soft": "Soft",
        "Direct": "Direct",
        "Question": "Question-based",
        "Urgency": "Urgent",
      };
      return map[ctaStyle] || "Direct";
    };

    const payload = {
      voiceTone: getVoiceTone(),
      formalityLevel: getFormalityLevel(formalityLevel[0]),
      technicalLevel: getTechnicalLevel(technicalLevel[0]),
      narrativeStyle: getNarrativeStyle(narrativeLevel[0]),
      wordsToAvoidJson: stringifyArray(wordsToAvoid.map((t) => t.text)),
      wordsEncouragedToUseJson: stringifyArray(wordsToUse.map((t) => t.text)),
      slangOrCulturalPreference: "",
      ctaStyle: getCtaStyle(),
      engagementFocus: "Encourage comments and shares",
      preferredPostLength: postLength,
      hookType: hookTypes[0] || "Question",
      emojiUsage: emojiFrequency,
      punctuationStyle: "Normal",
      hashtagMinCount: minHashtags[0],
      hashtagMaxCount: maxHashtags[0],
      hashtagMix: hashtagMixes.join(", "),
      platformFocus: "",
      contentTypePreference: "",
      brandPersonaDescription: "",
    };

    try {
      await saveMutation.mutateAsync(payload);

      if (mode === "settings") {
        setPromptsSaved(true);
        setTimeout(() => setPromptsSaved(false), 3000);
      }

      if (onSave) {
        onSave();
      }
    } catch (error) {
      console.error("Failed to save prompts:", error);
    } finally {
      setIsSavingPrompts(false);
    }
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-12 space-y-4">
        <Loader2 className="h-8 w-8 sm:h-10 sm:w-10 animate-spin text-primary" />
        <p className="text-sm sm:text-base text-muted-foreground">
          Loading...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Brand Personalities */}
      <div className="space-y-3">
        <Label className="text-sm sm:text-base">
          Brand Personality (Max 5)
        </Label>
        <div className="flex flex-wrap gap-2 p-3 rounded-lg border-2 border-transparent">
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
        <Label className="text-sm font-medium">Communication Style</Label>
        <div className="space-y-2">
          <div className="flex justify-between">
            <Label className="text-xs sm:text-sm">Formality Level</Label>
            <span className="text-xs text-muted-foreground">
              {formalityLevel[0]}
            </span>
          </div>
          <Slider
            value={formalityLevel}
            onValueChange={(val) => {
              setFormalityLevel(val);
              setPromptsSaved(false);
            }}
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
            onValueChange={(val) => {
              setTechnicalLevel(val);
              setPromptsSaved(false);
            }}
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
            onValueChange={(val) => {
              setNarrativeLevel(val);
              setPromptsSaved(false);
            }}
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
          setTags={(tags) => {
            setWordsToUse(tags as Tag[]);
            setPromptsSaved(false);
          }}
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
          setTags={(tags) => {
            setWordsToAvoid(tags as Tag[]);
            setPromptsSaved(false);
          }}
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
          Core Themes
        </Label>
        <TagInput
          tags={coreThemes}
          setTags={(tags) => {
            setCoreThemes(tags as Tag[]);
            setPromptsSaved(false);
          }}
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
              onClick={() => {
                setCtaStyle(style);
                setPromptsSaved(false);
              }}
            >
              {style}
            </Badge>
          ))}
        </div>
      </div>

      {/* Post Length */}
      <div className="space-y-3">
        <Label className="text-sm sm:text-base">
          Preferred Post Length
        </Label>
        <div className="flex flex-wrap gap-2">
          {POST_LENGTHS.map((length) => (
            <Badge
              key={length}
              variant={postLength === length ? "default" : "outline"}
              className="cursor-pointer text-xs sm:text-sm px-2 sm:px-3 py-1"
              onClick={() => {
                setPostLength(length);
                setPromptsSaved(false);
              }}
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
            <Label className="text-xs sm:text-sm">Min Count: {minHashtags[0]}</Label>
            <Slider
              value={minHashtags}
              onValueChange={(val) => {
                setMinHashtags(val);
                setPromptsSaved(false);
              }}
              max={30}
              step={1}
            />
          </div>
          <div className="space-y-2">
            <Label className="text-xs sm:text-sm">Max Count: {maxHashtags[0]}</Label>
            <Slider
              value={maxHashtags}
              onValueChange={(val) => {
                setMaxHashtags(val);
                setPromptsSaved(false);
              }}
              max={30}
              step={1}
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label className="text-xs sm:text-sm">Hashtag Mix</Label>
          <div className="flex flex-wrap gap-2">
            {HASHTAG_MIXES.map((mix) => (
              <Badge
                key={mix}
                variant={
                  hashtagMixes.includes(mix) ? "default" : "outline"
                }
                className="cursor-pointer text-xs px-2 py-1"
                onClick={() => toggleHashtagMix(mix)}
              >
                {mix}
              </Badge>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <Label className="text-xs sm:text-sm">Placement</Label>
          <div className="flex flex-wrap gap-2">
            {HASHTAG_PLACEMENTS.map((placement) => (
              <Badge
                key={placement}
                variant={
                  hashtagPlacement === placement ? "default" : "outline"
                }
                className="cursor-pointer text-xs px-2 py-1"
                onClick={() => {
                  setHashtagPlacement(placement);
                  setPromptsSaved(false);
                }}
              >
                {placement.replace(/([A-Z])/g, " $1").trim()}
              </Badge>
            ))}
          </div>
        </div>
      </div>

      {/* Emoji Frequency */}
      <div className="space-y-3">
        <Label className="text-sm">Emoji Usage</Label>
        <div className="flex flex-wrap gap-2">
          {EMOJI_FREQUENCIES.map((freq) => (
            <Badge
              key={freq}
              variant={emojiFrequency === freq ? "default" : "outline"}
              className="cursor-pointer text-xs sm:text-sm px-2 sm:px-3 py-1"
              onClick={() => {
                setEmojiFrequency(freq);
                setPromptsSaved(false);
              }}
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

      {/* Save Button */}
      {showSaveButton && (
        <div className={mode === "settings" ? "flex justify-end pt-4" : ""}>
          <Button
            type="button"
            onClick={handleSavePrompts}
            disabled={isSavingPrompts}
            className={mode === "onboarding" ? "w-full mt-5" : "bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white"}
          >
            {isSavingPrompts ? (
              <>
                <Loader2 className="mr-2 h-3 w-3 sm:h-4 sm:w-4 animate-spin" />
                Saving...
              </>
            ) : promptsSaved && mode === "settings" ? (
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
              "Save Prompts"
            )}
          </Button>
        </div>
      )}
    </div>
  );
}
