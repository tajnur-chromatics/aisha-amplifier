import { z } from "zod";

/**
 * Zod validation schema for SafetyGuardrails
 * Only 5 fields are required: profanityFilterLevel, disclaimerType, forbiddenTopics, forbiddenKeywords, sensitiveTopicWarnings
 * All array fields require at least 1 item
 * All other fields are optional
 */
export const safetyGuardrailsSchema = z.object({
  // Optional fields with defaults
  requireManualReviewForAllPosts: z.boolean().optional(),
  autoApprovalConfidenceThreshold: z
    .number()
    .min(0, "Must be at least 0")
    .max(100, "Must be at most 100")
    .optional(),

  // Required field
  profanityFilterLevel: z.string().min(1, "Profanity filter level is required"),

  // Optional detection toggles
  detectOffensiveLanguage: z.boolean().optional(),
  detectViolence: z.boolean().optional(),
  detectHateSpeech: z.boolean().optional(),
  detectAdultContent: z.boolean().optional(),
  detectMisinformation: z.boolean().optional(),
  detectPoliticalBias: z.boolean().optional(),

  // Optional disclaimer toggle
  autoAddDisclaimer: z.boolean().optional(),

  // Required: At least 1 disclaimer type
  disclaimerType: z.array(z.string()).min(1, "At least one disclaimer type is required"),

  // Optional privacy toggles
  blockPersonalDataInPosts: z.boolean().optional(),
  detectSensitivePersonalInfo: z.boolean().optional(),

  // Required: At least 1 forbidden topic
  forbiddenTopics: z.array(z.string()).min(1, "At least one forbidden topic is required"),

  // Required: At least 1 forbidden keyword
  forbiddenKeywords: z.array(z.string()).min(1, "At least one forbidden keyword is required"),

  // Required: At least 1 sensitive topic warning
  sensitiveTopicWarnings: z.array(z.string()).min(1, "At least one sensitive topic warning is required"),

  // Optional logging toggles
  logAllFlaggedContent: z.boolean().optional(),
  notifyAdminOnViolation: z.boolean().optional(),
});

export type SafetyGuardrailsFormData = z.infer<typeof safetyGuardrailsSchema>;
