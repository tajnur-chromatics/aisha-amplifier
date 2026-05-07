import { z } from "zod";

export const customPostGeneratorSchema = z.object({
  topic: z.string().max(200, "Topic is too long").optional(),
  additionalContext: z.string().optional(),
  tone: z.enum(["Friendly", "Professional", "Casual", "Formal", "Humorous", "Inspirational", "Educational"]).optional(),
  customTone: z.string().optional(),
  postLanguage: z.string().optional(),
  wordCount: z.number().min(50, "Minimum 50 words").max(500, "Maximum 500 words").optional(),
  targetAudience: z.string().optional(),
  ageGroup: z.string().optional(),
  gender: z.enum(["Male", "Female", "All", "Other"]).optional(),
  includeHashtags: z.boolean().optional(),
  maxHashtags: z.number().min(0).max(30).optional(),
  customHashtags: z.string().optional(),
  includeEmojis: z.boolean().optional(),
  includeCallToAction: z.boolean().optional(),
  callToActionType: z.enum(["Engagement", "VisitWebsite", "ShopNow", "LearnMore", "SignUp", "Custom"]).optional(),
  customCTA: z.string().optional(),
  platforms: z.array(z.enum(["Instagram", "Facebook", "Twitter", "LinkedIn", "TikTok"])).optional(),
  contentStyle: z.enum(["Story", "Educational", "Promotional", "Inspirational", "News", "Tutorial"]).optional(),
  addPersonalTouch: z.boolean().optional(),
  keywords: z.string().optional(),
  avoidWords: z.string().optional(),
  userNotes: z.string().optional(),
});

export type CustomPostGeneratorFormData = z.infer<typeof customPostGeneratorSchema>;
