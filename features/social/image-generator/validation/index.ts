
import { z } from "zod";

export const customImageGeneratorSchema = z.object({
  prompt: z
    .string()
    .min(1, "Prompt is required")
    .max(1000, "Prompt is too long (max 1000 characters)"),
  negativePrompt: z
    .string()
    .min(1, "Negative prompt is required")
    .max(500, "Negative prompt is too long (max 500 characters)"),
  referenceImageUrl: z
    .string()
    .min(1, "Reference image URL is required")
    .url("Must be a valid URL"),
  referenceStrength: z
    .number()
    .min(0, "Reference strength must be between 0 and 1")
    .max(1, "Reference strength must be between 0 and 1"),
  mood: z.enum([
    "Energetic",
    "Calm",
    "Professional",
    "Fun",
    "Dramatic",
    "Minimalist",
  ]),
  artStyle: z.enum([
    "Realistic",
    "Illustration",
    "3D Render",
    "Watercolor",
    "Oil Painting",
    "Digital Art",
    "Minimalist",
    "Abstract",
  ]),
  colorScheme: z
    .string()
    .min(1, "Color scheme is required")
    .max(200, "Color scheme is too long"),
  composition: z.enum([
    "Rule-of-thirds",
    "Centered",
    "Symmetrical",
    "Asymmetrical",
    "Leading-lines",
  ]),
  lighting: z.enum([
    "Golden-hour natural light",
    "Studio lighting",
    "Soft diffused",
    "Dramatic shadows",
    "Backlit",
    "Natural daylight",
  ]),
  viewAngle: z.enum([
    "Eye-level",
    "Low angle",
    "High angle",
    "Bird's eye view",
    "Dutch angle",
  ]),
  aspectRatio: z.enum(["1:1", "4:5", "16:9", "9:16", "3:4", "4:3"]),
  quality: z.enum(["SD", "HD", "UHD", "4K"]),
  count: z
    .number()
    .int("Count must be a whole number")
    .min(1, "Count must be at least 1")
    .max(10, "Count cannot exceed 10 images"),
  mainSubject: z
    .string()
    .min(1, "Main subject is required")
    .max(300, "Main subject is too long"),
  background: z
    .string()
    .min(1, "Background is required")
    .max(300, "Background is too long"),
  includeText: z.boolean(),
  
  // CHANGE 1: Made textContent optional instead of required
  // OLD: textContent: z.string().min(1, "Text content is required").max(200, "Text content is too long"),
  textContent: z.string().max(200, "Text content is too long").optional(),
  
  // CHANGE 2: Made textStyle optional instead of required enum
  // OLD: textStyle: z.enum(["Bold modern sans-serif", "Elegant serif", "Handwritten", "Minimal", "Graffiti", "Retro"]),
  textStyle: z.enum([
    "Bold modern sans-serif",
    "Elegant serif",
    "Handwritten",
    "Minimal",
    "Graffiti",
    "Retro",
  ]).optional(),
  
  platform: z.enum([
    "Instagram",
    "Facebook",
    "Twitter",
    "LinkedIn",
    "Pinterest",
    "TikTok",
  ]),
  postType: z.enum(["Feed", "Story", "Reel", "Carousel"]),
  removeBackground: z.boolean(),
  effects: z
    .string()
    .min(1, "Effects are required")
    .max(200, "Effects description is too long"),
  creativityLevel: z
    .number()
    .min(0, "Creativity level must be between 0 and 1")
    .max(1, "Creativity level must be between 0 and 1"),
  brandColors: z
    .string()
    .min(1, "Brand colors are required")
    .regex(
      /^(#[0-9A-Fa-f]{6})(,#[0-9A-Fa-f]{6})*$/,
      "Brand colors must be comma-separated hex colors (e.g., #FF0000,#00FF00)"
    ),
  brandStyle: z
    .string()
    .min(1, "Brand style is required")
    .max(300, "Brand style is too long"),
  userNotes: z
    .string()
    .min(1, "User notes are required")
    .max(500, "User notes are too long"),
})
// CHANGE 3: Added this refine block to make textContent required only when includeText is true
.refine((data) => {
  if (data.includeText) {
    return data.textContent && data.textContent.length > 0;
  }
  return true;
}, {
  message: "Text content is required when including text",
  path: ["textContent"],
})
// CHANGE 4: Added this refine block to make textStyle required only when includeText is true
.refine((data) => {
  if (data.includeText) {
    return data.textStyle && data.textStyle.length > 0;
  }
  return true;
}, {
  message: "Text style is required when including text",
  path: ["textStyle"],
});

export type CustomImageGeneratorFormData = z.infer<
  typeof customImageGeneratorSchema
>;
