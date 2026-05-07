import type {
  MessageReceivedResponse,
  ContentReadyResponse,
  GenerationFailedResponse,
  GenerationCancelledResponse,
  AgentProgressResponse,
  AgentCompleteResponse,
  AgentStreamTokenResponse,
  GenerationProgressResponse,
  TypingIndicatorResponse,
  ProgressUpdateResponse,
  AgentErrorResponse,
  ErrorResponse,
} from "@/types/aisha-chat";
import { AgentErrorType, ProgressStage } from "@/types/aisha-chat";

let msgCounter = 0;

export function createMessageReceivedResponse(
  overrides: Partial<MessageReceivedResponse> = {},
): MessageReceivedResponse {
  msgCounter++;
  return {
    messageId: msgCounter,
    role: "assistant",
    message: `Response message ${msgCounter}`,
    data: null,
    actionTriggered: null,
    requiresMoreInfo: false,
    nextQuestion: null,
    generationStatus: null,
    createdAt: new Date().toISOString(),
    conversationId: 1,
    ...overrides,
  };
}

export function createContentReadyResponse(
  overrides: Partial<ContentReadyResponse> = {},
): ContentReadyResponse {
  return {
    conversationId: 1,
    messageId: 1,
    bentoAIContentId: 100,
    contentType: 0,
    textContent: "Generated post content",
    mediaUrl: undefined,
    postSentiment: "Positive",
    engagementScore: 75,
    error: null,
    completedAt: new Date().toISOString(),
    ...overrides,
  };
}

export function createGenerationFailedResponse(
  overrides: Partial<GenerationFailedResponse> = {},
): GenerationFailedResponse {
  return {
    conversationId: 1,
    messageId: 1,
    error: "Generation failed due to quota exceeded",
    canRetry: true,
    ...overrides,
  };
}

export function createGenerationCancelledResponse(
  overrides: Partial<GenerationCancelledResponse> = {},
): GenerationCancelledResponse {
  return {
    conversationId: 1,
    messageId: 1,
    message: "Generation cancelled successfully.",
    ...overrides,
  };
}

export function createTypingIndicatorResponse(
  overrides: Partial<TypingIndicatorResponse> = {},
): TypingIndicatorResponse {
  return {
    isTyping: true,
    conversationId: 1,
    ...overrides,
  };
}

export function createProgressUpdateResponse(
  overrides: Partial<ProgressUpdateResponse> = {},
): ProgressUpdateResponse {
  return {
    userId: 1,
    conversationId: 1,
    stage: ProgressStage.AnalyzingIntent,
    message: "Analyzing your request...",
    ...overrides,
  };
}

export function createErrorResponse(
  overrides: Partial<ErrorResponse> = {},
): ErrorResponse {
  return {
    message: "Something went wrong",
    error: null,
    ...overrides,
  };
}

export function createAgentProgressResponse(
  overrides: Partial<AgentProgressResponse> = {},
): AgentProgressResponse {
  return {
    userId: 1,
    conversationId: 1,
    stepIndex: 0,
    totalSteps: 3,
    step: "Analyzing your posts...",
    detail: "Found: images outperform text 3x",
    uiAction: null,
    ...overrides,
  };
}

export function createAgentCompleteResponse(
  overrides: Partial<AgentCompleteResponse> = {},
): AgentCompleteResponse {
  return {
    userId: 1,
    conversationId: 1,
    finalMessage: "Here is your generated content.",
    summary: { stepsCompleted: 3, toolsUsed: ["get_brand_context", "generate_text_content"] },
    contentData: null,
    ...overrides,
  };
}

export function createAgentErrorResponse(
  overrides: Partial<AgentErrorResponse> = {},
): AgentErrorResponse {
  return {
    userId: 1,
    conversationId: 1,
    message: "Something went wrong processing your request.",
    errorType: AgentErrorType.General,
    ...overrides,
  };
}

export function createAgentStreamTokenResponse(
  overrides: Partial<AgentStreamTokenResponse> = {},
): AgentStreamTokenResponse {
  return {
    userId: 1,
    conversationId: 1,
    token: "Hello ",
    isComplete: false,
    ...overrides,
  };
}

export function createGenerationProgressResponse(
  overrides: Partial<GenerationProgressResponse> = {},
): GenerationProgressResponse {
  return {
    conversationId: 1,
    messageId: 1,
    type: "Image",
    generationId: 890,
    status: "Processing",
    progressPercentage: 50,
    currentStep: "Generating image...",
    estimatedTimeRemaining: "~10 seconds",
    ...overrides,
  };
}
