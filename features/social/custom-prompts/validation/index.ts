import { z } from "zod";

// Enum schemas
const brandPersonalitySchema = z.enum([
  "Innovative",
  "Trustworthy",
  "Fun",
  "Expert",
  "Empathetic",
  "Bold",
  "Authentic",
  "Luxury",
] as const);

const ctaTypeSchema = z.enum([
  "VisitWebsite",
  "ShopNow",
  "LearnMore",
  "SignUp",
  "CommentBelow",
  "ShareWithFriends",
  "DMUs",
  "BookNow",
  "FollowUs",
  "Custom",
] as const);

const ctaStyleSchema = z.enum([
  "Direct",
  "Soft",
  "Question",
  "Urgency",
] as const);

const hookTypeSchema = z.enum([
  "Question",
  "Statistic",
  "Story",
  "Controversial",
  "Relatable",
  "Educational",
] as const);

const postLengthSchema = z.enum(["Short", "Medium", "Long"] as const);

const hashtagPlacementSchema = z.enum([
  "EndOfPost",
  "WithinPost",
  "Comments",
] as const);

const hashtagMixSchema = z.enum([
  "Branded",
  "Trending",
  "Niche",
  "Location",
] as const);

const emojiFrequencySchema = z.enum([
  "None",
  "Minimal",
  "Moderate",
  "Heavy",
] as const);

const emojiStyleSchema = z.enum([
  "Professional",
  "Playful",
  "Themed",
] as const);

// Communication Style Schema
const communicationStyleSchema = z.object({
  formalityLevel: z.number().min(0).max(100).default(50),
  technicalLevel: z.number().min(0).max(100).default(50),
  narrativeLevel: z.number().min(0).max(100).default(50),
});

// Content Template Schema
const contentTemplateSchema = z.object({
  templateId: z.number().optional(),
  templateName: z.string().min(1, "Template name is required"),
  postType: z.string().min(1, "Post type is required"),
  promptTemplate: z
    .string()
    .min(10, "Prompt template must be at least 10 characters"),
  variables: z.array(z.string()).default([]),
  exampleOutput: z.string().optional(),
});

// CTA Configuration Schema
const ctaConfigurationSchema = z.object({
  primaryCTATypes: z
    .array(ctaTypeSchema)
    .min(1, "At least one CTA type is required"),
  ctaStyle: ctaStyleSchema.default("Direct"),
  customCTAs: z.array(z.string()).default([]),
});

// Hashtag Strategy Schema
const hashtagStrategySchema = z
  .object({
    minCount: z.number().min(0).max(30).default(3),
    maxCount: z.number().min(0).max(30).default(10),
    hashtagMix: z
      .array(hashtagMixSchema)
      .min(1, "At least one hashtag mix is required"),
    placement: hashtagPlacementSchema.default("EndOfPost"),
    alwaysInclude: z.array(z.string()).default([]),
  })
  .refine((data) => data.minCount <= data.maxCount, {
    message: "Minimum count cannot exceed maximum count",
    path: ["minCount"],
  });

// Post Structure Schema
const postStructureSchema = z.object({
  preferredLength: postLengthSchema.default("Medium"),
  hookTypes: z.array(hookTypeSchema).min(1, "At least one hook type is required"),
  emojiFrequency: emojiFrequencySchema.default("Moderate"),
  emojiStyle: emojiStyleSchema.default("Professional"),
});

// Main validation schema
export const customPromptsSchema = z.object({
  brandPersonalities: z
    .array(brandPersonalitySchema)
    .max(5, "Maximum 5 brand personalities allowed")
    .default([]),
  communicationStyle: communicationStyleSchema,
  wordsToUse: z.array(z.string()).default([]),
  wordsToAvoid: z.array(z.string()).default([]),
  brandVoiceDescription: z.string().optional(),
  contentTemplates: z.array(contentTemplateSchema).default([]),
  ctaConfiguration: ctaConfigurationSchema,
  coreThemes: z.array(z.string()).default([]),
  seasonalThemes: z.array(z.string()).default([]),
  avoidTopics: z.array(z.string()).default([]),
  postStructure: postStructureSchema,
  hashtagStrategy: hashtagStrategySchema,
  mustIncludeElements: z.array(z.string()).default([]),
  neverIncludeElements: z.array(z.string()).default([]),
  isActive: z.boolean().default(true),
});

export type CustomPromptsFormValues = z.infer<typeof customPromptsSchema>;

// Template variable extraction utility
export const extractVariables = (template: string): string[] => {
  const regex = /\{([^}]+)\}/g;
  const variables: string[] = [];
  let match;

  while ((match = regex.exec(template)) !== null) {
    if (!variables.includes(match[1])) {
      variables.push(match[1]);
    }
  }

  return variables;
};
