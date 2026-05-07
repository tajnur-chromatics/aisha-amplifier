/**
 * Custom Prompts Types
 * Defines the structure for AI content generation customization
 */

export type BrandPersonality =
  | "Innovative"
  | "Trustworthy"
  | "Fun"
  | "Expert"
  | "Empathetic"
  | "Bold"
  | "Authentic"
  | "Luxury";

export type CTAType =
  | "VisitWebsite"
  | "ShopNow"
  | "LearnMore"
  | "SignUp"
  | "CommentBelow"
  | "ShareWithFriends"
  | "DMUs"
  | "BookNow"
  | "FollowUs"
  | "Custom";

export type CTAStyle =
  | "Direct"
  | "Soft"
  | "Question"
  | "Urgency";

export type HookType =
  | "Question"
  | "Statistic"
  | "Story"
  | "Controversial"
  | "Relatable"
  | "Educational";

export type PostLength =
  | "Short"
  | "Medium"
  | "Long";

export type HashtagPlacement =
  | "EndOfPost"
  | "WithinPost"
  | "Comments";

export type HashtagMix =
  | "Branded"
  | "Trending"
  | "Niche"
  | "Location";

export type EmojiFrequency =
  | "None"
  | "Minimal"
  | "Moderate"
  | "Heavy";

export type EmojiStyle =
  | "Professional"
  | "Playful"
  | "Themed";

export interface CommunicationStyle {
  formalityLevel: number; // 0-100 (0 = very informal, 100 = very formal)
  technicalLevel: number; // 0-100 (0 = simple, 100 = technical)
  narrativeLevel: number; // 0-100 (0 = direct, 100 = story-driven)
}

export interface ContentTemplate {
  templateId?: number;
  templateName: string;
  postType: string; // "Text", "Image"
  promptTemplate: string;
  variables: string[];
  exampleOutput?: string;
}

export interface CTAConfiguration {
  primaryCTATypes: CTAType[];
  ctaStyle: CTAStyle;
  customCTAs: string[];
}

export interface HashtagStrategy {
  minCount: number;
  maxCount: number;
  hashtagMix: HashtagMix[];
  placement: HashtagPlacement;
  alwaysInclude: string[];
}

export interface PostStructure {
  preferredLength: PostLength;
  hookTypes: HookType[];
  emojiFrequency: EmojiFrequency;
  emojiStyle: EmojiStyle;
}

export interface CustomPrompts {
  customPromptsId?: number;
  userId?: number;
  userPageTokenId: number;

  // Brand Voice
  brandPersonalities: BrandPersonality[];
  communicationStyle: CommunicationStyle;
  wordsToUse: string[];
  wordsToAvoid: string[];
  brandVoiceDescription?: string;

  // Templates
  contentTemplates: ContentTemplate[];

  // CTA Configuration
  ctaConfiguration: CTAConfiguration;

  // Content Themes
  coreThemes: string[];
  seasonalThemes: string[];
  avoidTopics: string[];

  // Post Structure
  postStructure: PostStructure;
  hashtagStrategy: HashtagStrategy;

  // Content Rules
  mustIncludeElements: string[];
  neverIncludeElements: string[];

  // Metadata
  isActive: boolean;
  createdAtUtc?: string;
  updatedAtUtc?: string;
}

export interface CreateCustomPromptsRequest {
  userPageTokenId: number;
  brandPersonalities: BrandPersonality[];
  communicationStyle: CommunicationStyle;
  wordsToUse: string[];
  wordsToAvoid: string[];
  brandVoiceDescription?: string;
  contentTemplates: ContentTemplate[];
  ctaConfiguration: CTAConfiguration;
  coreThemes: string[];
  seasonalThemes: string[];
  avoidTopics: string[];
  postStructure: PostStructure;
  hashtagStrategy: HashtagStrategy;
  mustIncludeElements: string[];
  neverIncludeElements: string[];
  isActive: boolean;
}

export interface UpdateCustomPromptsRequest extends CreateCustomPromptsRequest {
  customPromptsId: number;
}

export interface CustomPromptsResponse {
  id: number;
  data: CustomPrompts | null;
  isSuccess: boolean;
  message: string;
}

export type CustomPromptsListResponse = CustomPrompts[];

// Form-specific types
export interface CustomPromptsFormValues {
  brandPersonalities: BrandPersonality[];
  communicationStyle: CommunicationStyle;
  wordsToUse: string[];
  wordsToAvoid: string[];
  brandVoiceDescription?: string;
  contentTemplates: ContentTemplate[];
  ctaConfiguration: CTAConfiguration;
  coreThemes: string[];
  seasonalThemes: string[];
  avoidTopics: string[];
  postStructure: PostStructure;
  hashtagStrategy: HashtagStrategy;
  mustIncludeElements: string[];
  neverIncludeElements: string[];
  isActive: boolean;
}
