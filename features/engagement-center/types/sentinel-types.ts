export interface CommenterHistory {
  TotalPreviousComments?: number;
  PositiveComments?: number;
  NegativeComments?: number;
  NeutralComments?: number;
  PrevailingSentiment?: string;
  HasPreviousCriticalComments?: boolean;
  HasPreviousEscalations?: boolean;
  FirstSeenUtc?: string;
  LastSeenUtc?: string;
}

export interface DetailJson {
  // Media processing
  processedImageUrl?: string;
  processedVideoUrl?: string;
  // Commenter history
  commenterHistory?: CommenterHistory;
  // Context
  threadDepth?: number;
  threadMessageCount?: number;
  brandName?: string;
  brandTone?: string;
  brandVoice?: string;
  replyPreference?: string;
  isAutoPublish?: boolean;
  isOrphanComment?: boolean;
  platform?: string;
  // Reasoning analysis
  commenterProfile?: string;
  commentIntent?: string;
  riskLevel?: string;
  urgency?: string;
  threadTemperature?: string;
  reasoning?: string;
  suggestedTone?: string;
  // Decision engine
  strategy?: string;
  matchedRule?: string;
  ruleExplanation?: string;
  replyPromptStrategy?: string;
  deferMinutes?: number;
  // Input signals
  inputRiskLevel?: string;
  inputIntent?: string;
  inputThreadTemp?: string;
  // Reply generation
  replyContent?: string;
  score?: number;
  insight?: string;
  // Re-evaluation fields
  newIntent?: string;
  newRiskLevel?: string;
  newThreadTemperature?: string;
  newStrategy?: string;
}

// Backward compat alias
export type TraceDetail = DetailJson;

export interface CommentAgentTrace {
  commentAgentTraceId: number;
  bentoCommentId: number;
  step: number;
  stepName: string;
  stepOrder: number;
  title: string;
  summary: string;
  detailJson: string;
  detail: DetailJson | null;
  startedAt: string;
  completedAt: string;
  durationMs: number;
  isSuccess: boolean;
  errorMessage: string | null;
}

export interface SentinelParams {
  commentId: number;
  pageNumber?: number;
  pageSize?: number;
}

export interface PaginationMetadata {
  currentPage: number;
  itemsPerPage: number;
  totalItems: number;
  totalPages: number;
}

export interface SentinelResponse {
  data: CommentAgentTrace[];
  pagination: PaginationMetadata;
}
