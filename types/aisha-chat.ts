// Aisha Chat & Content Assistant Types

export interface AishaConversation {
  mustardConversationId: number;
  conversationTitle: string;
  createdAt: string;
  updatedAt?: string;
  partialParametersJson?: string | null;
  brandMode?: boolean;
}

// Conversation List Item (from API list endpoint)
export interface ConversationListItem {
  mustardConversationId: number;
  userId: number;
  tenantId: number;
  conversationTitle: string;
  status: string;
  messageCount: number;
  lastActivityAt: string;
  startedAt: string;
  createdAt: string | null;
  updatedAt: string | null;
  totalGenerationsTriggered?: number;
  successfulGenerations?: number;
  failedGenerations?: number;
  partialParametersJson?: string | null;
}

// Message from API
export interface AishaMessage {
  mustardMessageId: number;
  conversationId: number;
  userId: number;
  role: "user" | "assistant";
  message: string;
  /** Raw stringified wizard state. Parse with parseMessageMetadata(). */
  metadataJson?: string | null;
  extractedIntent: string | null;
  extractedParametersJson: string | null;
  actionTriggered: string | null;
  linkedGenerationId: number | null;
  linkedGenerationType: string | null;
  generationStatus: "Pending" | "InProgress" | "Completed" | "Failed" | "Cancelled" | null;
  generationError: string | null;
  generationCompletedAt: string | null;
  createdAt: string;
  generatedContent?: {
    customPostGeneratorId?: number;
    generatedContent?: string;
    topic?: string;
    tone?: string;
    wordCount?: number;
    [key: string]: unknown; // Allow other fields
  };
}

// Update Conversation Request
export interface UpdateConversationRequest {
  mustardConversationId: number;
  conversationTitle: string;
  brandId: string;
  status?: string;
}

// Delete Conversation Response
export interface DeleteConversationResponse {
  message: string;
}

// Archive Conversation Response
export interface ArchiveConversationResponse {
  message: string;
}

export interface CreateConversationRequest {
  conversationTitle: string | null;
  brandId: string;
  brandMode: boolean;
}

export interface CreateConversationResponse {
  isSuccess: boolean;
  id: number;
  message?: string;
}

export interface SendMessageRequest {
  conversationId: number;
  message: string;
}

// Generation Content Types
export interface SentimentAnalysis {
  overall: string;
  positivity: number;
  negativity: number;
  neutrality: number;
  emotions?: string[];
}

export interface GeneratedContent {
  generatedContent: string;
  topic?: string;
  tone?: string;
  wordCount?: number;
  platform?: string[]; // Array of platforms
  sentimentAnalysis?: SentimentAnalysis;
  hashtags?: string[];
  keywords?: string[];
}

export interface GenerationStatus {
  status: "Pending" | "Processing" | "Completed" | "Failed";
  type: string | null; // "Post" | "Image" | "Reel"
  generationId: number | null;
  estimatedTime?: string | null;
  content?: GeneratedContent | null;
  error?: string | null;
}

// Follow-up queries data from assistant messages
export interface MessageData {
  aiFollowupQueries?: string[];
  userFollowupQueries?: string[];
}

// SignalR Event Responses
export interface MessageReceivedResponse {
  messageId: number | null;
  role: "user" | "assistant" | "system";
  message: string;
  data: MessageData | null;
  actionTriggered: string | null;
  requiresMoreInfo: boolean;
  nextQuestion: string | null;
  generationStatus: GenerationStatus | null;
  createdAt: string;
  // FE-only convenience fields (derived from generationStatus or message context)
  conversationId?: number;
  linkedGenerationType?: string | null;
  linkedGenerationId?: number | null;
}

export interface ContentReadyResponse {
  conversationId?: number;
  messageId?: number;
  bentoAIContentId?: number;
  contentType?: number; // 0=Post/Text, 1=Image, 2=Reel
  textContent?: string;
  mediaUrl?: string;
  postSentiment?: string;
  engagementScore?: number;
  error?: string | null;
  completedAt?: string;
}

// Map numeric contentType to string type name
// Aligns with AishaContentType enum: Text=0, Image=1, Video=2
export function contentTypeToString(contentType: number | undefined): string | undefined {
  switch (contentType) {
    case 0:
      return "Post"; // AishaContentType.Text
    case 1:
      return "Image"; // AishaContentType.Image
    case 2:
      return "Reel"; // AishaContentType.Video
    default:
      return undefined;
  }
}

export interface GenerationFailedResponse {
  conversationId: number;
  messageId: number;
  error: string;
  canRetry: boolean;
}

export interface GenerationCancelledResponse {
  conversationId: number;
  messageId: number;
  message: string;
}

export interface TypingIndicatorResponse {
  isTyping: boolean;
  conversationId: number;
}

export enum ProgressStage {
  LoadingContext = 1,
  AnalyzingIntent = 2,
  RetrievingData = 3,
  PreparingResponse = 4,
}

export interface ProgressUpdateResponse {
  userId: number;
  conversationId: number;
  stage: ProgressStage;
  message: string;
}

export interface ConversationEventResponse {
  conversationId: number;
}

export interface ErrorResponse {
  message: string;
  error: string | null;
}

// Agent Event Responses
export interface AgentStepMetadata {
  tool?: string;
  summary?: string;
  status?: string;
  [key: string]: unknown;
}

export type PickerKind = "product" | "clip" | "avatar" | "audio" | "hook";

export interface AgentUiAction {
  type: string; // "open_content_editor" | "open_analytics_page" | "open_scheduler" | "asset_picker" | "hook_picker"
  entity_id: number | null;
  /** BE sends camelCase `pickerType`; some surfaces send snake_case. Accept both. */
  picker_type?: PickerKind;
  pickerType?: PickerKind;
  entityId?: number | null;
}

// ===== Wizard metadata (persisted on AishaMessage.metadataJson) =====
// Used to re-hydrate picker/hook UI state when replaying conversation history.

/** Single asset item shown in an asset_picker. Shape mirrors backend tool output. */
export interface WizardPickerAsset {
  id: number;
  title?: string;
  label?: string;
  thumbnail_url?: string | null;
  original_url?: string | null;
  video_url?: string | null;
  asset_type?: string; // "Product" | "Avatar" | "Audio" | "Clip"
  media_type?: string; // "Image" | "Video" | "Audio"
  tags?: string | null;
  product_name?: string | null;
  // Clip-only fields
  content_role?: string | null;
  moods?: string | null;
  settings?: string | null;
  duration_secs?: number | null;
  gender?: string | null;
  match_score?: number | null;
  /**
   * Tells the FE which table the `id` resolves to. Currently set on clip
   * picker_data: "brand_asset" for user uploads (prepended in the list),
   * "clip_library" for stock clips. Forwarded back to the BE on selection.
   */
  source?: "brand_asset" | "clip_library";
}

export interface WizardPickerToolData {
  tool: string; // "list_brand_assets" | "search_clips" | "suggest_hooks" | ...
  data: {
    assets?: WizardPickerAsset[];
    clips?: WizardPickerAsset[];
    hooks?: string[];
    asset_type?: string;
    intent?: string;
    total_count?: number;
    shown_count?: number;
    offset?: number;
    has_more?: boolean;
    next_offset?: number;
    [key: string]: unknown;
  };
}

export interface WizardSummaryToolData {
  tool: string;
  data: {
    asset_type?: string;
    total_count?: number;
    shown_count?: number;
    offset?: number;
    has_more?: boolean;
    filter_role?: string | null;
    filter_mood?: string | null;
    product_tags_used?: number;
    intent?: string;
    hook_count?: number;
    [key: string]: unknown;
  };
}

/** Assistant message metadata: snapshot of a wizard step shown to the user. */
export interface WizardStepMetadata {
  type: "wizard_step";
  completed_tools?: string[];
  reasoning?: string;
  ui_action?: AgentUiAction;
  picker_data?: WizardPickerToolData[];
  summary_data?: WizardSummaryToolData[];
}

/** User message metadata: the selection(s) the user made in the previous step. */
export interface WizardSelection {
  kind: PickerKind;
  id: number;
  label: string;
  source?: "brand_asset" | "clip_library" | string;
}

export interface WizardInputMetadata {
  type: "wizard_input";
  selections: WizardSelection[];
}

export type MessageMetadata = WizardStepMetadata | WizardInputMetadata;

/** Parse AishaMessage.metadataJson safely. Returns null if missing or invalid. */
export function parseMessageMetadata(metadataJson?: string | null): MessageMetadata | null {
  if (!metadataJson) return null;
  try {
    const parsed = JSON.parse(metadataJson);
    if (parsed && typeof parsed === "object" && (parsed.type === "wizard_step" || parsed.type === "wizard_input")) {
      return parsed as MessageMetadata;
    }
    return null;
  } catch {
    return null;
  }
}

export interface AgentProgressResponse {
  userId: number;
  conversationId: number;
  stepIndex: number;
  totalSteps: number;
  step: string;
  detail: string;
  uiAction: AgentUiAction | null;
  data?: unknown;
}

// UI-enriched version used in component state (derived from AgentProgressResponse)
export interface AgentProgressStep {
  stepIndex: number;
  step: string | AgentStepMetadata;
  detail?: string | AgentStepMetadata;
  uiAction?: AgentUiAction;
  totalSteps?: number;
  conversationId?: number;
  data?: unknown;
  isStale?: boolean;
  /** Replayed selection for stale pickers (history). id for asset/clip/avatar/audio, text for hooks. */
  preselected?: { id?: number; text?: string };
}

export interface AgentCompleteContentData {
  bentoAIContentId: number;
  contentType: string; // "Image" | "Post" | "Reel"
  textContent: string | null;
  mediaUrl: string | null;
}

export interface AgentCompleteSummary {
  stepsCompleted: number;
  toolsUsed: string[];
}

export interface AgentCompleteResponse {
  userId: number;
  conversationId: number;
  finalMessage: string;
  summary: AgentCompleteSummary | null;
  contentData: AgentCompleteContentData | null;
}

export enum AgentErrorType {
  General = 1,
  InsufficientCredits = 2,
}

export interface AgentErrorResponse {
  userId: number;
  conversationId: number;
  message: string;
  errorType?: AgentErrorType;
}

export interface AgentStreamTokenResponse {
  userId: number;
  conversationId: number;
  token: string;
  isComplete: boolean;
}

export interface GenerationProgressResponse {
  conversationId: number;
  messageId: number;
  type: string; // "Post" | "Image" | "Reel"
  generationId: number;
  status: string; // "Queued" | "Processing" | "Rendering" | "Finalizing"
  progressPercentage: number | null;
  currentStep: string | null;
  estimatedTimeRemaining: string | null;
}

// Bonus SignalR Event DTOs (not in core 14 but on the hub)
export interface MessageReceivedAckResponse {
  conversationId: number;
  status: string; // "processing"
}

export interface UserTypingResponse {
  userId: number;
  conversationId: number;
  isTyping: boolean;
}

export interface MustardMessageDto {
  mustardMessageId: number;
  conversationId: number;
  userId: number;
  role: "user" | "assistant";
  message: string;
  metadataJson?: string | null;
  extractedIntent: string | null;
  extractedParametersJson: string | null;
  actionTriggered: string | null;
  linkedGenerationId: number | null;
  linkedGenerationType: string | null;
  generationStatus: string | null;
  generationError: string | null;
  generationCompletedAt: string | null;
  createdAt: string;
}

export interface ConversationHistoryResponse {
  conversationId: number;
  messages: MustardMessageDto[];
}

export interface PongResponse {
  timestamp: string;
}

// Accumulated agent progress state for UI rendering
export interface AgentProgressState {
  conversationId: number;
  steps: AgentProgressStep[];
  isActive: boolean;
  hasError: boolean;
  startedAt: number;
}

export type AgentStepStatus = "pending" | "in-progress" | "success" | "error";

// Derive step status from detail text
export function getAgentStepStatus(detail?: unknown): AgentStepStatus {
  if (!detail) return "pending";
  const d = (typeof detail === "string" ? detail : JSON.stringify(detail)).toLowerCase();
  if (d.includes("fail") || d.includes("error")) return "error";
  if (d.includes("generating") || d.includes("queued") || d.includes("started")) return "in-progress";
  return "success";
}

// SignalR Hub Method Names (for type safety)
export enum SignalRMethods {
  // Server -> Client Events
  ON_MESSAGE_RECEIVED = "OnMessageReceived",
  ON_CONTENT_READY = "OnContentReady",
  ON_GENERATION_FAILED = "OnGenerationFailed",
  ON_GENERATION_CANCELLED = "OnGenerationCancelled",
  TYPING_INDICATOR = "TypingIndicator",
  PROGRESS_UPDATE = "ProgressUpdate",
  ERROR = "Error",
  JOINED_CONVERSATION = "JoinedConversation",
  LEFT_CONVERSATION = "LeftConversation",
  AGENT_PROGRESS = "AgentProgress",
  AGENT_COMPLETE = "AgentComplete",
  AGENT_ERROR = "AgentError",
  AGENT_STREAM_TOKEN = "AgentStreamToken",
  ON_GENERATION_PROGRESS = "OnGenerationProgress",
  MESSAGE_RECEIVED_ACK = "MessageReceived",
  USER_TYPING = "UserTyping",
  CONVERSATION_HISTORY = "ConversationHistory",
  PONG = "Pong",

  // Client -> Server Methods
  SEND_MESSAGE = "SendMessage",
  JOIN_CONVERSATION = "JoinConversation",
  LEAVE_CONVERSATION = "LeaveConversation",
  REGENERATE_RESPONSE = "RegenerateResponse",
  CANCEL_GENERATION = "CancelGeneration",
}

// Chat Message for UI State
export interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: Date;
  generatedContent?: GeneratedContent;
  isGenerating?: boolean;
  url?: string;
  urls?: string[];
  thumbnailUrl?: string;
  linkedGenerationType?: string | null;
  linkedGenerationId?: number | null;
  bentoAIContentId?: number;
  bentoMessageId?: number;
  actionTriggered?: string | null;
  requiresMoreInfo?: boolean;
  nextQuestion?: string | null;
  generationStatus?: "Pending" | "Processing" | "Completed" | "Failed" | "Cancelled" | null;
  canRetry?: boolean;
  // Follow-up queries for assistant messages
  aiFollowupQueries?: string[];
  userFollowupQueries?: string[];
  // Agent completion content data
  contentData?: AgentCompleteContentData | null;
  createdAt?: string;
  isStreaming?: boolean;
  agentSteps?: AgentProgressStep[];
  conversationId?: number;
  /** Parsed wizard state (asset/hook picker snapshot or user selection) for replaying history. */
  wizardMetadata?: MessageMetadata;
}

// SignalR Connection State
export enum ConnectionState {
  DISCONNECTED = "Disconnected",
  CONNECTING = "Connecting",
  CONNECTED = "Connected",
  RECONNECTING = "Reconnecting",
  DISCONNECTING = "Disconnecting",
}

export interface SignalRConnectionInfo {
  state: ConnectionState;
  conversationId: number | null;
  isTyping: boolean;
  error: string | null;
}
