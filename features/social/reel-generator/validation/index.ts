import { z } from "zod";

export const customReelGeneratorSchema = z.object({
  topic: z.string().min(1, "Topic is required").max(200, "Topic is too long"),
  scriptOrNarration: z
    .string()
    .min(1, "Script or narration is required")
    .max(2000, "Script is too long"),
  durationSeconds: z
    .number()
    .int()
    .min(5, "Duration must be at least 5 seconds")
    .max(180, "Duration cannot exceed 3 minutes"),
  referenceImageUrl: z
    .string()
    .min(1, "Reference image URL is required")
    .url("Must be a valid URL"),
  referenceVideoUrl: z
    .string()
    .min(1, "Reference video URL is required")
    .url("Must be a valid URL"),
  visualStyle: z.enum([
    "Cinematic",
    "Minimal",
    "Vibrant",
    "Dark & Moody",
    "Retro",
    "Modern",
  ]),
  colorPalette: z
    .string()
    .min(1, "Color palette is required")
    .max(200, "Color palette description is too long"),
  reelType: z.enum([
    "Motivational",
    "Educational",
    "Entertainment",
    "Product Showcase",
    "Behind the Scenes",
    "Testimonial",
  ]),
  includeTextOverlay: z.boolean(),
  textOverlayContent: z
    .string()
    .min(1, "Text overlay content is required")
    .max(200, "Text overlay is too long"),
  textPosition: z.enum(["Top", "Center", "Bottom"]),
  includeMusic: z.boolean(),
  musicMood: z
    .string()
    .min(1, "Music mood is required")
    .max(100, "Music mood is too long"),
  includeVoiceover: z.boolean(),
  voiceoverText: z
    .string()
    .min(1, "Voiceover text is required")
    .max(1000, "Voiceover text is too long"),
  platformJson: z
    .string()
    .min(1, "At least one platform is required")
    .refine(
      (val) => {
        try {
          const parsed = JSON.parse(val);
          return Array.isArray(parsed) && parsed.length > 0;
        } catch {
          return false;
        }
      },
      { message: "Platform must be a valid JSON array with at least one item" }
    ),
  aspectRatio: z.enum(["9:16", "1:1", "16:9", "4:5"]),
  addHook: z.boolean(),
  hookStyle: z.enum(["Question", "Statement", "Statistic", "Story"]),
  addCTA: z.boolean(),
  ctaText: z
    .string()
    .min(1, "CTA text is required")
    .max(200, "CTA text is too long"),
  transitions: z
    .string()
    .min(1, "Transitions description is required")
    .max(300, "Transitions description is too long"),
  specialEffects: z
    .string()
    .min(1, "Special effects description is required")
    .max(300, "Special effects description is too long"),
  autoCaptions: z.boolean(),
  userNotes: z
    .string()
    .min(1, "User notes are required")
    .max(500, "User notes are too long"),
});

export type CustomReelGeneratorFormData = z.infer<
  typeof customReelGeneratorSchema
>;
