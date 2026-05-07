// --- Platform type (shared across calendar) ---
export type PlatformType = "instagram" | "facebook" | "tiktok";

// --- Enums (0-indexed to match actual API response) ---

export enum AishaSchedulerStatus {
  Draft = 1,
  Scheduled = 2,
  Published = 3,
  Blocked = 4,
  Failed = 5,
}

export enum ScheduledBy {
  Auto = 0,
  System = 1,
  User = 2,
  Admin = 3,
}

export enum TriggeredFrom {
  User = 1,
  Auto = 2,
  ManuallyCreated = 3,
}

export enum AishaContentType {
  Text = 0,
  Image = 1,
  Video = 2,
}

export enum ImproveContentAction {
  Improve = 1,
  RewriteTone = 2,
  Shorten = 3,
  Expand = 4,
  AddHashtags = 5,
}

// --- Interfaces ---

export interface AishaSchedulerContent {
  textContent: string;
  mediaUrl: string;
  contentType: AishaContentType;
  sentimentAnalysisJson: string;
  postSentiment: string;
  engagementScore: number;
  triggeredFrom: TriggeredFrom;
}

export interface AishaScheduler {
  bentoSchedulerId: number;
  whenToPublish: string;
  publishedOn: string | null;
  status: AishaSchedulerStatus;
  platform: string;
  platformUID: string | null;
  platformLink: string | null;
  scheduledBy: ScheduledBy;
  userId: number;
  userPageTokenId: number;
  platformSpecificName: string;
  // Note: casing matches backend API field name
  platformSpecificprofilePic: string | null;
  brandId: number;
  bentoAIContentId: number;
  error?: string;
  content: AishaSchedulerContent;
}

export interface AishaSchedulerParams {
  Platform?: string;
  Status?: AishaSchedulerStatus;
  ContentType?: AishaContentType;
  TriggeredFrom?: TriggeredFrom;
  UserPageTokenId?: number;
  BrandId?: number;
  FromDate?: string;
  ToDate?: string;
  OrderBy?: "whenToPublish" | "whenToPublishDesc" | "publishedOn" | "publishedOnDesc";
}

export interface PaginationHeader {
  currentPage: number;
  itemsPerPage: number;
  totalItems: number;
  totalPages: number;
}

export type AishaSchedulersResponse = AishaScheduler[];

// --- Request/Response ---

export interface CreateAishaSchedulerRequest {
  whenToPublish: string;
  platform: string;
  userPageTokenId: number;
  bentoAIContentId: number;
  forceCreate?: boolean;
}

export interface CreateAishaSchedulerResponse {
  id: number;
  data: string;
  isSuccess: boolean;
  message: string;
}

export interface UpdateAishaSchedulerRequest {
  bentoSchedulerId: number;
  whenToPublish: string;
  platform: string;
  userPageTokenId: number;
}

// --- Parsed Sentiment Analysis ---

export interface CaptionCheck {
  hookType: string | null;
  hasCta: boolean;
  hasHashtags: boolean;
  hashtagCount: number;
  hashtagVerdict: string;
  hasEmojis: boolean;
  lengthScore: string;
  hasQuestion: boolean;
  mediaScore: string | null;
  checksPassed: number;
  checksTotal: number;
  hasEngagement?: boolean;
}

export interface SemanticCompleteness {
  verdict: string;
  coveredTopics: string[];
  missingTopics: string[];
  reason: string;
}

export interface UserBaseline {
  medianLikes: number;
  medianComments: number;
  totalPostsAnalyzed: number;
}

export interface SentimentAnalysis {
  sentiment: string;
  emotion: string;
  whySentiment: string;
  whyEmotion: string;
  // Legacy fields (old format)
  engagementScore: number;
  score: number;
  whyEngagementScore: string;
  whyScore: string;
  // New fields
  captionCheck: CaptionCheck | null;
  semanticCompleteness: SemanticCompleteness | null;
  relativePrediction: string | null;
  confidence: string | null;
  performanceFactors: string[];
  suggestedChanges: string[];
  userBaseline: UserBaseline | null;
}

// --- Helper Functions ---

function parseCaptionCheck(raw: Record<string, unknown>): CaptionCheck {
  return {
    hookType: (raw.hook_type as string) ?? null,
    hasCta: !!raw.has_cta,
    hasHashtags: !!raw.has_hashtags,
    hashtagCount: (raw.hashtag_count as number) ?? 0,
    hashtagVerdict: (raw.hashtag_verdict as string) ?? "good",
    hasEmojis: !!raw.has_emojis,
    lengthScore: (raw.length_score as string) ?? "good",
    hasQuestion: !!raw.has_question,
    mediaScore: (raw.media_score as string) ?? null,
    checksPassed: (raw.checks_passed as number) ?? 0,
    checksTotal: (raw.checks_total as number) ?? 0,
    hasEngagement: !!raw.has_engagement,
  };
}

function parseSemanticCompleteness(raw: Record<string, unknown>): SemanticCompleteness {
  return {
    verdict: (raw.verdict as string) ?? "adequate",
    coveredTopics: (raw.covered_topics as string[]) ?? [],
    missingTopics: (raw.missing_topics as string[]) ?? [],
    reason: (raw.reason as string) ?? "",
  };
}

function parseUserBaseline(raw: Record<string, unknown>): UserBaseline {
  return {
    medianLikes: (raw.median_likes as number) ?? 0,
    medianComments: (raw.median_comments as number) ?? 0,
    totalPostsAnalyzed: (raw.total_posts_analyzed as number) ?? 0,
  };
}

/**
 * Parses sentimentAnalysisJson string into structured data.
 * Supports both legacy (engagementScore/score) and new (captionCheck/prediction) formats.
 * Returns null if parsing fails or string is empty.
 */
export function parseSentimentAnalysis(jsonString: string | undefined | null): SentimentAnalysis | null {
  if (!jsonString) return null;
  try {
    const parsed = JSON.parse(jsonString);
    if (!parsed || typeof parsed !== "object") return null;
    return {
      sentiment: parsed.sentiment || "",
      emotion: parsed.emotion || "",
      whySentiment: parsed.why_sentiment || "",
      whyEmotion: parsed.why_emotion || "",
      // Legacy
      engagementScore: parsed.engagement_score ?? 0,
      score: parsed.score ?? 0,
      whyEngagementScore: parsed.why_engagement_score || "",
      whyScore: parsed.why_score || "",
      // New
      captionCheck: parsed.caption_check ? parseCaptionCheck(parsed.caption_check) : null,
      semanticCompleteness: parsed.semantic_completeness
        ? parseSemanticCompleteness(parsed.semantic_completeness)
        : null,
      relativePrediction: parsed.relative_prediction ?? null,
      confidence: parsed.confidence ?? null,
      performanceFactors: parsed.performance_factors ?? [],
      suggestedChanges: parsed.suggested_changes ?? [],
      userBaseline: parsed.user_baseline ? parseUserBaseline(parsed.user_baseline) : null,
    };
  } catch {
    return null;
  }
}

/**
 * Returns display label for content type.
 *   0 → "Post", 1 → "Image", 2 → "Reel"
 */
export function getPostTypeLabel(contentType: AishaContentType): string {
  switch (contentType) {
    case AishaContentType.Image:
      return "Image";
    case AishaContentType.Video:
      return "Reel";
    case AishaContentType.Text:
    default:
      return "Post";
  }
}

/**
 * Returns lowercase post type key for filtering/display.
 *   0 → "post", 1 → "image", 2 → "reel"
 */
export function getPostTypeKey(contentType: AishaContentType): string {
  switch (contentType) {
    case AishaContentType.Image:
      return "image";
    case AishaContentType.Video:
      return "reel";
    case AishaContentType.Text:
    default:
      return "post";
  }
}

/**
 * Checks if a AishaScheduler item is published.
 */
export function isAishaPublished(status: AishaSchedulerStatus): boolean {
  return status === AishaSchedulerStatus.Published;
}

/**
 * Returns human-readable label for a AishaSchedulerStatus.
 */
export function getStatusLabel(status: AishaSchedulerStatus): string {
  switch (status) {
    case AishaSchedulerStatus.Draft:
      return "Draft";
    case AishaSchedulerStatus.Scheduled:
      return "Scheduled";
    case AishaSchedulerStatus.Published:
      return "Published";
    case AishaSchedulerStatus.Blocked:
      return "Blocked";
    case AishaSchedulerStatus.Failed:
      return "Failed";
    default:
      return "Unknown";
  }
}

/**
 * Returns Tailwind badge classes for a AishaSchedulerStatus.
 * Includes both light and dark mode classes.
 */
export function getStatusBadgeClass(status: AishaSchedulerStatus): string {
  switch (status) {
    case AishaSchedulerStatus.Draft:
      return "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300";
    case AishaSchedulerStatus.Scheduled:
      return "bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-300";
    case AishaSchedulerStatus.Published:
      return "bg-green-50 text-green-600 dark:bg-green-900/30 dark:text-green-300";
    case AishaSchedulerStatus.Blocked:
      return "bg-amber-50 text-amber-600 dark:bg-amber-900/30 dark:text-amber-300";
    case AishaSchedulerStatus.Failed:
      return "bg-red-50 text-red-600 dark:bg-red-900/30 dark:text-red-300";
    default:
      return "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300";
  }
}

/**
 * Checks if a post can be dragged (rescheduled) based on its status.
 * Only Draft and Scheduled posts can be rescheduled.
 */
export function isDraggableStatus(status: AishaSchedulerStatus): boolean {
  return status === AishaSchedulerStatus.Draft || status === AishaSchedulerStatus.Scheduled;
}

/**
 * Normalises the platform string from the API to a typed PlatformType.
 */
export function normalizePlatform(platform: string): PlatformType {
  const lower = platform.toLowerCase();
  if (lower === "facebook") return "facebook";
  if (lower === "tiktok") return "tiktok";
  return "instagram";
}

/**
 * Extracts media info from AishaSchedulerContent.
 * Returns null if no media URL is present.
 */
export function getContentMedia(content: AishaSchedulerContent): { type: "video" | "image"; url: string } | null {
  const mediaUrl = content.mediaUrl || "";
  if (!mediaUrl) return null;

  if (content.contentType === AishaContentType.Video) {
    return { type: "video", url: mediaUrl };
  }
  return { type: "image", url: mediaUrl };
}

/**
 * Gets thumbnail URL from content.
 * For video: uses mediaUrl as thumbnail.
 * For image: uses mediaUrl.
 * For text with media attachment: uses mediaUrl.
 */
export function getThumbnailUrl(content: AishaSchedulerContent): string | null {
  return content.mediaUrl || null;
}

export interface UpdateAishaAIContentRequest {
  bentoAIContentId: number;
  textContent: string;
  mediaUrl: string;
}

export interface ImproveContentRequest {
  textContent: string;
  toneType: string;
  action: ImproveContentAction;
}

export interface ImproveContentResponse {
  id: number;
  data: string;
  isSuccess: boolean;
  message: string;
}

export type PublishInstantlyResponse = ImproveContentResponse;

export interface PublishInstantlyRequest {
  contentId: number;
  platform: string;
  userPageTokenId: number;
  bentoSchedulerId: number | null;
}

export interface CreateAishaAIContentRequest {
  textContent: string;
  mediaUrl: string;
}

export interface CreateAishaAIContentResponse {
  id: number;
  data: string;
  isSuccess: boolean;
  message: string;
}

export interface UpdateAishaSchedulerStatusRequest {
  bentoSchedulerId: number;
  status: AishaSchedulerStatus;
}
