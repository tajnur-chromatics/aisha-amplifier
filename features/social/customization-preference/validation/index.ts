import * as z from "zod";

/**
 * Helper: Validate JSON string array format
 */
const isValidJsonArray = (val: string): boolean => {
  if (!val || val.trim() === "") return false;
  try {
    const parsed = JSON.parse(val);
    return Array.isArray(parsed);
  } catch {
    return false;
  }
};

/**
 * Zod validation schema for CustomizationPreference
 * All fields are optional
 */
export const customizationPreferenceSchema = z
  .object({
    // Core fields (optional)
    voiceTone: z.string().optional(),
    formalityLevel: z.string().optional(),
    technicalLevel: z.string().optional(),
    narrativeStyle: z.string().optional(),

    // Optional fields
    wordsToAvoidJson: z
      .string()
      .refine((val) => !val || val === "[]" || isValidJsonArray(val), "Must be a valid JSON array")
      .optional(),

    wordsEncouragedToUseJson: z
      .string()
      .refine((val) => !val || val === "[]" || isValidJsonArray(val), "Must be a valid JSON array")
      .optional(),

    slangOrCulturalPreference: z.string().optional(),

    ctaStyle: z.string().optional(),
    engagementFocus: z.string().optional(),
    preferredPostLength: z.string().optional(),
    hookType: z.string().optional(),
    emojiUsage: z.string().optional(),
    punctuationStyle: z.string().optional(),

    hashtagMinCount: z
      .number()
      .min(0, "Minimum hashtag count must be at least 0")
      .max(30, "Minimum hashtag count cannot exceed 30")
      .optional(),

    hashtagMaxCount: z
      .number()
      .min(0, "Maximum hashtag count must be at least 0")
      .max(30, "Maximum hashtag count cannot exceed 30")
      .optional(),

    hashtagMix: z.string().optional(),
    platformFocus: z.string().optional(),
    contentTypePreference: z.string().optional(),

    brandPersonaDescription: z
      .string()
      .max(1000, "Brand persona description must be less than 1000 characters")
      .optional(),
  })
  .refine(
    (data) => {
      // Only validate min/max relationship if both are provided
      if (data.hashtagMinCount !== undefined && data.hashtagMaxCount !== undefined) {
        return data.hashtagMinCount <= data.hashtagMaxCount;
      }
      return true;
    },
    {
      message: "Minimum hashtag count cannot be greater than maximum",
      path: ["hashtagMinCount"],
    }
  );

export type CustomizationPreferenceFormData = z.infer<typeof customizationPreferenceSchema>;
