import { z } from "zod";

// Define the schema for preferences form
export const preferencesSchema = z
  .object({
    mainContentType: z.string().min(1, "Main content type is required"),
    customMainContentLabel: z.string().optional(),
    postSubContentType: z.array(z.string()).default([]),
    postTypes: z
      .array(z.string())
      .min(1, "At least one post type is required"),
    preferredPlatforms: z
      .array(z.string())
      .min(1, "At least one platform is required"),
    postLanguage: z.string().default("English"),
    maxDailyPosts: z.number().min(1).max(8).default(8),
    requireHumanReview: z.boolean().default(true),
    useEmojis: z.boolean().default(true),
    useHashtags: z.boolean().default(true),
    isActive: z.boolean().default(true),
    facePhotoUrl: z.string().optional(),
  })
  .refine(
    (data) => {
      // If main content type is "Other", custom label is required
      if (data.mainContentType === "Other") {
        return data.customMainContentLabel && data.customMainContentLabel.trim().length > 0;
      }
      return true;
    },
    {
      message: "Please enter a custom content type label",
      path: ["customMainContentLabel"],
    }
  );

export type PreferencesFormValues = z.infer<typeof preferencesSchema>;