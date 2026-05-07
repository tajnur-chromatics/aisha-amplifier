import { z } from "zod";
import { AutonomyType, CommentReplyPreference } from "@/features/brand/types";
import { CATEGORIES } from "@/features/brand/types/brand-configuration.types";
import { containsSocialDomain, isValidURL } from "@/lib/url-utils";

/**
 * brandName is always required even when hideBasicInfo=true.
 * This works because the form is always initialized from an existing Brand,
 * so brandName has a valid value even when the field is hidden.
 */
export const brandConfigurationSchema = z.object({
  // Basic info
  brandName: z.string().min(1, "Brand name is required"),
  selectedCategory: z.enum(CATEGORIES).nullable(),
  customCategory: z.string(),
  description: z.string(),
  targetAudience: z.string().max(300, "Maximum 300 characters"),
  websites: z
    .string()
    .refine((val) => !val.trim() || isValidURL(val), "Invalid website URL")
    .refine(
      (val) => !containsSocialDomain(val),
      "Social media accounts should be connected in the Social Accounts section, not here. Please enter your brand's marketing or managing website instead.",
    ),

  // AI settings
  autonomyType: z.nativeEnum(AutonomyType),
  maxDailyPosts: z.number(),
  brandVoice: z.string(),
  creativityRange: z.number().min(0).max(100),
  riskSensitivity: z.number().min(0).max(100),

  // Content guardrails
  sensitiveTopics: z.array(z.string()),
  forbiddenTopics: z.array(z.string()),
  detectOffensiveLanguage: z.boolean(),
  detectViolence: z.boolean(),
  detectHateSpeech: z.boolean(),
  detectMisinformation: z.boolean(),
  detectPoliticalBias: z.boolean(),
  detectSensitivePersonalInfo: z.boolean(),
  commentReplyPreference: z.nativeEnum(CommentReplyPreference),
});

export type BrandConfigurationFormValues = z.infer<typeof brandConfigurationSchema>;
