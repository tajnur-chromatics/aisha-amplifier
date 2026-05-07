/**
 * Customization Preference Types
 * Defines the structure for AI content generation customization settings
 */

// Field-specific types for better type safety
export type VoiceTone = "Friendly" | "Professional" | "Inspirational" | "Bold";
export type FormalityLevel = "Informal" | "Neutral" | "Formal";
export type TechnicalLevel = "Simple" | "Intermediate" | "Advanced";
export type NarrativeStyle = "Direct" | "Story-driven" | "Conversational" | "Analytical";
export type CTAStyle = "Soft" | "Direct" | "Question-based" | "Urgent";
export type EngagementFocus = "Encourage comments and shares" | "Drive clicks" | "Boost shares";
export type PostLength = "Short" | "Medium" | "Long";
export type HookType = "Question" | "Statistic" | "Story" | "Controversial" | "Relatable";
export type EmojiUsage = "None" | "Minimal" | "Moderate" | "Heavy";
export type PunctuationStyle = "Normal" | "Expressive" | "Minimal";

// Main entity interface
export interface CustomizationPreference {
  customizationPreferenceId: number;
  voiceTone: string;
  formalityLevel: string;
  technicalLevel: string;
  narrativeStyle: string;
  wordsToAvoidJson: string; // JSON string array
  wordsEncouragedToUseJson: string; // JSON string array
  slangOrCulturalPreference: string;
  ctaStyle: string;
  engagementFocus: string;
  preferredPostLength: string;
  hookType: string;
  emojiUsage: string;
  punctuationStyle: string;
  hashtagMinCount: number;
  hashtagMaxCount: number;
  hashtagMix: string;
  platformFocus: string;
  contentTypePreference: string;
  brandPersonaDescription: string;
  userId: number;
  userUniqueId: string;
}

// Request payload for POST (UPSERT operation)
export interface CreateCustomizationPreferenceRequest {
  voiceTone: string;
  formalityLevel: string;
  technicalLevel: string;
  narrativeStyle: string;
  wordsToAvoidJson: string; // JSON stringified array
  wordsEncouragedToUseJson: string; // JSON stringified array
  slangOrCulturalPreference: string;
  ctaStyle: string;
  engagementFocus: string;
  preferredPostLength: string;
  hookType: string;
  emojiUsage: string;
  punctuationStyle: string;
  hashtagMinCount: number;
  hashtagMaxCount: number;
  hashtagMix: string;
  platformFocus: string;
  contentTypePreference: string;
  brandPersonaDescription: string;
}

// API response structure
export interface CustomizationPreferenceResponse {
  id: number;
  data: null;
  isSuccess: boolean;
  message: string;
  errors?: Record<string, string[]>;
}

// Select options constants
export const VOICE_TONE_OPTIONS: VoiceTone[] = [
  "Friendly",
  "Professional",
  "Inspirational",
  "Bold",
];

export const FORMALITY_LEVEL_OPTIONS: FormalityLevel[] = [
  "Informal",
  "Neutral",
  "Formal",
];

export const TECHNICAL_LEVEL_OPTIONS: TechnicalLevel[] = [
  "Simple",
  "Intermediate",
  "Advanced",
];

export const NARRATIVE_STYLE_OPTIONS: NarrativeStyle[] = [
  "Direct",
  "Story-driven",
  "Conversational",
  "Analytical",
];

export const CTA_STYLE_OPTIONS: CTAStyle[] = [
  "Soft",
  "Direct",
  "Question-based",
  "Urgent",
];

export const ENGAGEMENT_FOCUS_OPTIONS: EngagementFocus[] = [
  "Encourage comments and shares",
  "Drive clicks",
  "Boost shares",
];

export const POST_LENGTH_OPTIONS: PostLength[] = [
  "Short",
  "Medium",
  "Long",
];

export const HOOK_TYPE_OPTIONS: HookType[] = [
  "Question",
  "Statistic",
  "Story",
  "Controversial",
  "Relatable",
];

export const EMOJI_USAGE_OPTIONS: EmojiUsage[] = [
  "None",
  "Minimal",
  "Moderate",
  "Heavy",
];

export const PUNCTUATION_STYLE_OPTIONS: PunctuationStyle[] = [
  "Normal",
  "Expressive",
  "Minimal",
];
