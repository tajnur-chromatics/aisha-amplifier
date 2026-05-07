import type {
  AishaConversation,
  ConversationListItem,
  AishaMessage,
  ChatMessage,
  CreateConversationResponse,
} from "@/types/aisha-chat";

let convCounter = 0;
let msgCounter = 0;

export function createConversation(
  overrides: Partial<AishaConversation> = {}
): AishaConversation {
  convCounter++;
  return {
    mustardConversationId: convCounter,
    conversationTitle: `Test Conversation ${convCounter}`,
    createdAt: new Date().toISOString(),
    ...overrides,
  };
}

export function createConversationListItem(
  overrides: Partial<ConversationListItem> = {}
): ConversationListItem {
  convCounter++;
  const now = new Date().toISOString();
  return {
    mustardConversationId: convCounter,
    userId: 1,
    tenantId: 1,
    conversationTitle: `Conversation ${convCounter}`,
    status: "Active",
    messageCount: 5,
    lastActivityAt: now,
    startedAt: now,
    createdAt: now,
    updatedAt: now,
    ...overrides,
  };
}

export function createAishaMessage(
  overrides: Partial<AishaMessage> = {}
): AishaMessage {
  msgCounter++;
  return {
    mustardMessageId: msgCounter,
    conversationId: 1,
    userId: 1,
    role: "assistant",
    message: `Test message ${msgCounter}`,
    extractedIntent: null,
    extractedParametersJson: null,
    actionTriggered: null,
    linkedGenerationId: null,
    linkedGenerationType: null,
    generationStatus: null,
    generationError: null,
    generationCompletedAt: null,
    createdAt: new Date().toISOString(),
    ...overrides,
  };
}

export function createUserMessage(
  overrides: Partial<AishaMessage> = {}
): AishaMessage {
  return createAishaMessage({
    role: "user",
    message: "What content should I post today?",
    ...overrides,
  });
}

export function createChatMessage(
  overrides: Partial<ChatMessage> = {}
): ChatMessage {
  msgCounter++;
  return {
    id: `msg-${msgCounter}`,
    role: "assistant",
    content: `Chat message ${msgCounter}`,
    timestamp: new Date(),
    ...overrides,
  };
}

export function createCreateConversationResponse(
  overrides: Partial<CreateConversationResponse> = {}
): CreateConversationResponse {
  convCounter++;
  return {
    isSuccess: true,
    id: convCounter,
    message: "Conversation created",
    ...overrides,
  };
}

/**
 * Creates a list of conversation items - useful for testing pagination
 */
export function createConversationList(
  count: number,
  overrides: Partial<ConversationListItem> = {}
): ConversationListItem[] {
  return Array.from({ length: count }, () =>
    createConversationListItem(overrides)
  );
}
