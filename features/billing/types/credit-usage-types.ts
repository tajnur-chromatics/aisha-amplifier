export enum TransactionType {
  Credit = 1,
  Debit = 2,
}

export const TRANSACTION_TYPE_LABELS: Record<TransactionType, string> = {
  [TransactionType.Credit]: "Credit",
  [TransactionType.Debit]: "Debit",
};

export enum CreditUsageOperation {
  Unknown = 0,

  // Credit Operations (1xxxx)
  Purchase = 10101,
  Gift = 10201,
  Bonus = 10301,
  Refund = 10401,
  Adjustment = 10501,
  Transfer = 10601,
  Compensation = 10701,
  Promotion = 10801,
  Rollback = 10901,

  // Debit - Chat (2xxxx - 01xx)
  Chat = 20101,
  ConversationTitle = 20102,
  ChatToolCall = 20103,

  // Debit - Agent (2xxxx - 02xx)
  AgentPlanning = 20201,
  AgentSynthesis = 20202,

  // Debit - Content (2xxxx - 03xx)
  ContentAnalysis = 20301,
  ContentModeration = 20302,
  ContentMetadata = 20303,
  CaptionGeneration = 20304,
  ImproveCaption = 20305,

  // Debit - Image (2xxxx - 04xx)
  ImageGeneration = 20401,
  ImageCreative = 20402,
  ImageCreativeVideoFrame = 20403,
  ImageEditorAnalyzeTransform = 20404,
  ImageSummary = 20405,

  // Debit - Video (2xxxx - 05xx)
  VideoGeneration = 20501,
  VideoCreative = 20502,
  VideoSummary = 20503,

  // Debit - Analytics (2xxxx - 06xx)
  SentimentAnalysis = 20601,
  ThumbnailAnalysis = 20602,
  DashboardSummary = 20603,
  AnalyticsInsights = 20604,

  // Debit - Brand & Page (2xxxx - 07xx)
  PagePreference = 20701,
  BrandAnalysis = 20702,
  BrandPlan = 20703,

  // Debit - Knowledge (2xxxx - 08xx)
  KnowledgeSummary = 20801,
  KeywordExtraction = 20802,
  KnowledgeChunkSummary = 20803,

  // Debit - Posting (2xxxx - 09xx)
  PostingTime = 20901,
  PostingPlan = 20902,

  // Debit - Comment (2xxxx - 10xx)
  CommentReply = 21001,
  CommentReasoning = 21002,

  // Debit - AI Search (2xxxx - 11xx)
  AiSearchIntent = 21101,
  AiSearchSummarizePage = 21102,
  AiSearchSummarizePost = 21103,
  AiSearchFilterPost = 21104,
  AiSearchFilterComment = 21105,
  AiSearchFilterPage = 21106,
  AiSearchRankPost = 21107,
  AiSearchComparePage = 21108,
  AiSearchComparePost = 21109,
  AiSearchComparePeriodPage = 21110,
  AiSearchComparePeriodPost = 21111,
  AiSearchExplainPage = 21112,
  AiSearchExplainPost = 21113,
  AiSearchRecommendPage = 21114,
  AiSearchRecommendPost = 21115,
  AiSearchPredictPage = 21116,
  AiSearchPredictPost = 21117,
  AiSearchCreateContentIdea = 21118,
  AiSearchConverse = 21119,
  AiSearchReflect = 21120,

  // Debit - Asset (2xxxx - 12xx)
  AssetTagGeneration = 21201,
  AssetImageAnalysis = 21202,

  // Debit - Other (2xxxx - 13xx)
  PersonaProfile = 21301,
}

export const OPERATION_LABELS: Record<CreditUsageOperation, string> = {
  [CreditUsageOperation.Unknown]: "Unknown",
  [CreditUsageOperation.Purchase]: "Purchase",
  [CreditUsageOperation.Gift]: "Gift",
  [CreditUsageOperation.Bonus]: "Bonus",
  [CreditUsageOperation.Refund]: "Refund",
  [CreditUsageOperation.Adjustment]: "Adjustment",
  [CreditUsageOperation.Transfer]: "Transfer",
  [CreditUsageOperation.Compensation]: "Compensation",
  [CreditUsageOperation.Promotion]: "Promotion",
  [CreditUsageOperation.Rollback]: "Rollback",
  [CreditUsageOperation.Chat]: "Chat",
  [CreditUsageOperation.ConversationTitle]: "Conversation Title",
  [CreditUsageOperation.ChatToolCall]: "Chat Tool Call",
  [CreditUsageOperation.AgentPlanning]: "Agent Planning",
  [CreditUsageOperation.AgentSynthesis]: "Agent Synthesis",
  [CreditUsageOperation.ContentAnalysis]: "Content Analysis",
  [CreditUsageOperation.ContentModeration]: "Content Moderation",
  [CreditUsageOperation.ContentMetadata]: "Content Metadata",
  [CreditUsageOperation.CaptionGeneration]: "Caption Generation",
  [CreditUsageOperation.ImproveCaption]: "Improve Caption",
  [CreditUsageOperation.ImageGeneration]: "Image Generation",
  [CreditUsageOperation.ImageCreative]: "Image Creative",
  [CreditUsageOperation.ImageCreativeVideoFrame]: "Image Creative Video Frame",
  [CreditUsageOperation.ImageEditorAnalyzeTransform]: "Image Editor Analyze Transform",
  [CreditUsageOperation.ImageSummary]: "Image Summary",
  [CreditUsageOperation.VideoGeneration]: "Video Generation",
  [CreditUsageOperation.VideoCreative]: "Video Creative",
  [CreditUsageOperation.VideoSummary]: "Video Summary",
  [CreditUsageOperation.SentimentAnalysis]: "Sentiment Analysis",
  [CreditUsageOperation.ThumbnailAnalysis]: "Thumbnail Analysis",
  [CreditUsageOperation.DashboardSummary]: "Dashboard Summary",
  [CreditUsageOperation.AnalyticsInsights]: "Analytics Insights",
  [CreditUsageOperation.PagePreference]: "Page Preference",
  [CreditUsageOperation.BrandAnalysis]: "Brand Analysis",
  [CreditUsageOperation.BrandPlan]: "Brand Plan",
  [CreditUsageOperation.KnowledgeSummary]: "Knowledge Summary",
  [CreditUsageOperation.KeywordExtraction]: "Keyword Extraction",
  [CreditUsageOperation.KnowledgeChunkSummary]: "Knowledge Chunk Summary",
  [CreditUsageOperation.PostingTime]: "Posting Time",
  [CreditUsageOperation.PostingPlan]: "Posting Plan",
  [CreditUsageOperation.CommentReply]: "Comment Reply",
  [CreditUsageOperation.CommentReasoning]: "Comment Reasoning",
  [CreditUsageOperation.AiSearchIntent]: "AI Search Intent",
  [CreditUsageOperation.AiSearchSummarizePage]: "AI Search Summarize Page",
  [CreditUsageOperation.AiSearchSummarizePost]: "AI Search Summarize Post",
  [CreditUsageOperation.AiSearchFilterPost]: "AI Search Filter Post",
  [CreditUsageOperation.AiSearchFilterComment]: "AI Search Filter Comment",
  [CreditUsageOperation.AiSearchFilterPage]: "AI Search Filter Page",
  [CreditUsageOperation.AiSearchRankPost]: "AI Search Rank Post",
  [CreditUsageOperation.AiSearchComparePage]: "AI Search Compare Page",
  [CreditUsageOperation.AiSearchComparePost]: "AI Search Compare Post",
  [CreditUsageOperation.AiSearchComparePeriodPage]: "AI Search Compare Period Page",
  [CreditUsageOperation.AiSearchComparePeriodPost]: "AI Search Compare Period Post",
  [CreditUsageOperation.AiSearchExplainPage]: "AI Search Explain Page",
  [CreditUsageOperation.AiSearchExplainPost]: "AI Search Explain Post",
  [CreditUsageOperation.AiSearchRecommendPage]: "AI Search Recommend Page",
  [CreditUsageOperation.AiSearchRecommendPost]: "AI Search Recommend Post",
  [CreditUsageOperation.AiSearchPredictPage]: "AI Search Predict Page",
  [CreditUsageOperation.AiSearchPredictPost]: "AI Search Predict Post",
  [CreditUsageOperation.AiSearchCreateContentIdea]: "AI Search Create Content Idea",
  [CreditUsageOperation.AiSearchConverse]: "AI Search Converse",
  [CreditUsageOperation.AiSearchReflect]: "AI Search Reflect",
  [CreditUsageOperation.AssetTagGeneration]: "Asset Tag Generation",
  [CreditUsageOperation.AssetImageAnalysis]: "Asset Image Analysis",
  [CreditUsageOperation.PersonaProfile]: "Persona Profile",
};

// Grouped operations for the filter dropdown
export const OPERATION_GROUPS: { label: string; operations: CreditUsageOperation[] }[] = [
  {
    label: "Chat",
    operations: [CreditUsageOperation.Chat, CreditUsageOperation.ConversationTitle, CreditUsageOperation.ChatToolCall],
  },
  {
    label: "Agent",
    operations: [CreditUsageOperation.AgentPlanning, CreditUsageOperation.AgentSynthesis],
  },
  {
    label: "Analytics",
    operations: [
      CreditUsageOperation.SentimentAnalysis,
      CreditUsageOperation.ThumbnailAnalysis,
      CreditUsageOperation.DashboardSummary,
      CreditUsageOperation.AnalyticsInsights,
    ],
  },
  {
    label: "Content",
    operations: [
      CreditUsageOperation.ContentAnalysis,
      CreditUsageOperation.ContentModeration,
      CreditUsageOperation.ContentMetadata,
      CreditUsageOperation.CaptionGeneration,
      CreditUsageOperation.ImproveCaption,
    ],
  },
  {
    label: "Image",
    operations: [
      CreditUsageOperation.ImageGeneration,
      CreditUsageOperation.ImageCreative,
      CreditUsageOperation.ImageCreativeVideoFrame,
      CreditUsageOperation.ImageEditorAnalyzeTransform,
      CreditUsageOperation.ImageSummary,
    ],
  },
  {
    label: "Video",
    operations: [
      CreditUsageOperation.VideoGeneration,
      CreditUsageOperation.VideoCreative,
      CreditUsageOperation.VideoSummary,
    ],
  },
  {
    label: "Brand & Page",
    operations: [
      CreditUsageOperation.PagePreference,
      CreditUsageOperation.BrandAnalysis,
      CreditUsageOperation.BrandPlan,
    ],
  },
  {
    label: "Knowledge",
    operations: [
      CreditUsageOperation.KnowledgeSummary,
      CreditUsageOperation.KeywordExtraction,
      CreditUsageOperation.KnowledgeChunkSummary,
    ],
  },
  {
    label: "Posting",
    operations: [CreditUsageOperation.PostingTime, CreditUsageOperation.PostingPlan],
  },
  {
    label: "Comments",
    operations: [CreditUsageOperation.CommentReply, CreditUsageOperation.CommentReasoning],
  },
  {
    label: "AI Search",
    operations: [
      CreditUsageOperation.AiSearchIntent,
      CreditUsageOperation.AiSearchSummarizePage,
      CreditUsageOperation.AiSearchSummarizePost,
      CreditUsageOperation.AiSearchFilterPost,
      CreditUsageOperation.AiSearchFilterComment,
      CreditUsageOperation.AiSearchFilterPage,
      CreditUsageOperation.AiSearchRankPost,
      CreditUsageOperation.AiSearchComparePage,
      CreditUsageOperation.AiSearchComparePost,
      CreditUsageOperation.AiSearchComparePeriodPage,
      CreditUsageOperation.AiSearchComparePeriodPost,
      CreditUsageOperation.AiSearchExplainPage,
      CreditUsageOperation.AiSearchExplainPost,
      CreditUsageOperation.AiSearchRecommendPage,
      CreditUsageOperation.AiSearchRecommendPost,
      CreditUsageOperation.AiSearchPredictPage,
      CreditUsageOperation.AiSearchPredictPost,
      CreditUsageOperation.AiSearchCreateContentIdea,
      CreditUsageOperation.AiSearchConverse,
      CreditUsageOperation.AiSearchReflect,
    ],
  },
  {
    label: "Credit Operations",
    operations: [
      CreditUsageOperation.Purchase,
      CreditUsageOperation.Gift,
      CreditUsageOperation.Bonus,
      CreditUsageOperation.Refund,
      CreditUsageOperation.Adjustment,
      CreditUsageOperation.Transfer,
      CreditUsageOperation.Compensation,
      CreditUsageOperation.Promotion,
      CreditUsageOperation.Rollback,
    ],
  },
  {
    label: "Assets",
    operations: [CreditUsageOperation.AssetTagGeneration, CreditUsageOperation.AssetImageAnalysis],
  },
  {
    label: "Other",
    operations: [CreditUsageOperation.PersonaProfile],
  },
];

export interface CreditUsage {
  creditUsageId: number;
  userId: number;
  userDisplayName: string;
  brandId: number | null;
  brandName: string;
  userPageTokenId: number | null;
  pageName: string;
  llmProvider: string;
  modelName: string;
  transactionType: TransactionType;
  operation: CreditUsageOperation;
  inputToken: number;
  inputCreditUsed: number;
  outputToken: number;
  outputCreditUsed: number;
  totalTokens: number;
  totalCreditUsed: number;
  responseTimeMs: number;
  isSuccess: boolean;
  errorMessage: string | null;
}

export interface CreditUsageParams {
  BrandId?: number;
  UserPageTokenId?: number;
  TransactionType?: TransactionType;
  Operation?: CreditUsageOperation;
  StartDate?: string;
  EndDate?: string;
  PageNumber?: number;
  PageSize?: number;
}

// Re-export shared PaginationHeader to avoid duplication
export type { PaginationHeader } from "@/features/brand/types";
