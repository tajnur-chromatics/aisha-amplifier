/**
 * Guardrails & Safety Types
 * Flat structure matching the actual API
 */

export type ProfanityLevel = "Off" | "Mild" | "Moderate" | "Strict";

export const PROFANITY_LEVELS: ProfanityLevel[] = [
  "Off",
  "Mild",
  "Moderate",
  "Strict",
];

export const DISCLAIMER_TYPES = [
  "None",
  "Sponsored Content",
  "Affiliate Links",
  "Sponsored Content, Affiliate Links",
] as const;

export type DisclaimerType = (typeof DISCLAIMER_TYPES)[number];

// ============================================
// MAIN INTERFACE - Flat structure matching API
// ============================================

export interface GuardrailsSafety {
  guardrailsAndSafetyId?: number;

  // Approval Controls
  requireManualReviewForAllPosts: boolean;
  autoApprovalConfidenceThreshold: number;

  // Content Detection (Required: profanityFilterLevel)
  profanityFilterLevel: string;
  detectOffensiveLanguage: boolean;
  detectViolence: boolean;
  detectHateSpeech: boolean;
  detectAdultContent: boolean;
  detectMisinformation: boolean;
  detectPoliticalBias: boolean;

  // Disclaimers (Required: disclaimerType)
  autoAddDisclaimer: boolean;
  disclaimerType: string;

  // Privacy & Data Protection
  blockPersonalDataInPosts: boolean;
  detectSensitivePersonalInfo: boolean;

  // Topics & Keywords - JSON strings (Required: all three)
  forbiddenTopicJson: string;
  forbiddenKeywordsJson: string;
  sensitiveTopicWarningJson: string;

  // Notifications
  logAllFlaggedContent: boolean;
  notifyAdminOnViolation: boolean;

  // Metadata
  createdAtUtc?: string;
  updatedAtUtc?: string;
}

// ============================================
// API REQUEST/RESPONSE TYPES
// ============================================

export interface CreateGuardrailsSafetyRequest {
  requireManualReviewForAllPosts: boolean;
  autoApprovalConfidenceThreshold: number;
  profanityFilterLevel: string;
  detectOffensiveLanguage: boolean;
  detectViolence: boolean;
  detectHateSpeech: boolean;
  detectAdultContent: boolean;
  detectMisinformation: boolean;
  detectPoliticalBias: boolean;
  autoAddDisclaimer: boolean;
  disclaimerType: string;
  blockPersonalDataInPosts: boolean;
  detectSensitivePersonalInfo: boolean;
  forbiddenTopicJson: string;
  forbiddenKeywordsJson: string;
  sensitiveTopicWarningJson: string;
  logAllFlaggedContent: boolean;
  notifyAdminOnViolation: boolean;
}

export interface UpdateGuardrailsSafetyRequest
  extends CreateGuardrailsSafetyRequest {
  guardrailsAndSafetyId: number;
}

export interface GuardrailsSafetyResponse {
  id: number;
  data: GuardrailsSafety | null;
  isSuccess: boolean;
  message: string;
}

export type GuardrailsSafetyListResponse = GuardrailsSafety;
