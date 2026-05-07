import { AutonomyType, CommentReplyPreference } from "@/features/brand/types";
import type { GuardrailKey } from "@/features/brand/types/brand-configuration.types";
import SnailIcon from "@/assets/icons/icons-v2/snail-icon";
import ProfessionalIcon from "@/assets/icons/icons-v2/professional-icon";
import RocketIcon from "@/assets/icons/icons-v2/rocket-icon";

/**
 * Uses canonical AutonomyType enum from types/index.ts.
 * UI labels: Co-Pilot (SemiAutomatic=1), Auto-Pilot (Automatic=2).
 */
export const AUTONOMY_OPTIONS = [
  {
    value: AutonomyType.SemiAutomatic,
    label: "Co-Pilot",
    description:
      "AI drafts, you publish. Every post lands in your drafts for review before going live.",
  },
  {
    value: AutonomyType.Automatic,
    label: "Auto-Pilot",
    description:
      "Posts go live automatically. On rare occasions, a post may need your review before publishing.",
  },
] as const;

export const COMMENT_REPLY_PREFERENCE_OPTIONS = [
  {
    value: CommentReplyPreference.ReplyToAll,
    label: "Reply to All",
    description: "Reply to everything including emojis and simple praise",
  },
  {
    value: CommentReplyPreference.ReplyToMeaningful,
    label: "Reply to Meaningful",
    description: "Skip single emojis/simple praise, reply to questions and complaints",
  },
  {
    value: CommentReplyPreference.CriticalOnly,
    label: "Critical Only",
    description: "Only reply to questions, complaints, and support requests",
  },
] as const;

export const FREQUENCY_OPTIONS = [
  {
    maxPosts: 2,
    label: "Low",
    description: "2 posts/day",
    icon: SnailIcon,
  },
  {
    maxPosts: 5,
    label: "Professional",
    description: "5 posts/day",
    icon: ProfessionalIcon,
  },
  {
    maxPosts: 8,
    label: "Extreme",
    description: "8 posts/day",
    icon: RocketIcon,
  },
] as const;

export const BRAND_VOICE_OPTIONS = [
  { value: "Professional", description: "Polished and precise" },
  { value: "Friendly", description: "Warm and chatty" },
  { value: "Candid", description: "Direct and encouraging" },
  { value: "Quirky", description: "Playful and imaginative" },
  { value: "Efficient", description: "Concise and plain" },
  { value: "Enthusiastic", description: "Exploratory and enthusiastic" },
  { value: "Bold", description: "Confident and assertive" },
  { value: "Witty", description: "Clever and humorous" },
] as const;

export const CONTENT_GUARDRAILS: ReadonlyArray<{
  key: GuardrailKey;
  label: string;
}> = [
  { key: "detectOffensiveLanguage", label: "Detect offensive language" },
  { key: "detectViolence", label: "Detect violence" },
  { key: "detectHateSpeech", label: "Detect hate speech" },
  { key: "detectMisinformation", label: "Detect misinformation" },
  { key: "detectPoliticalBias", label: "Detect political bias" },
  {
    key: "detectSensitivePersonalInfo",
    label: "Detect sensitive personal info",
  },
];

export const DEFAULT_DETECTION_SETTINGS: Record<GuardrailKey, boolean> = {
  detectOffensiveLanguage: true,
  detectViolence: true,
  detectHateSpeech: true,
  detectMisinformation: true,
  detectPoliticalBias: false, // intentionally off — most brands don't need political bias detection
  detectSensitivePersonalInfo: true,
};
