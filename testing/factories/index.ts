/**
 * Test Data Factories
 *
 * Centralized export for all test data builders.
 * Use these instead of inline test data to keep tests focused on behavior.
 *
 * Usage:
 *   import { createAuthUser, createBrand } from "@/testing/factories";
 */

export {
  createAuthUser,
  createAdminUser,
  createSuperAdminUser,
  createUnauthenticatedState,
  createAuthenticatedState,
  createLoadingAuthState,
  createServerErrorAuthState,
} from "./auth.factory";

export {
  createBrand,
  createManualBrand,
  createAutoBrand,
  createInactiveBrand,
  createBrandRequest,
  createBrandResponse,
  createConnectedPage,
  createUserSocialToken,
  createPaginationHeader,
} from "./brand.factory";

export {
  createConversation,
  createConversationListItem,
  createAishaMessage,
  createUserMessage,
  createChatMessage,
  createCreateConversationResponse,
  createConversationList,
} from "./conversation.factory";

export {
  createMessageReceivedResponse,
  createContentReadyResponse,
  createGenerationFailedResponse,
  createGenerationCancelledResponse,
  createTypingIndicatorResponse,
  createProgressUpdateResponse,
  createErrorResponse,
  createAgentProgressResponse,
  createAgentCompleteResponse,
  createAgentErrorResponse,
  createAgentStreamTokenResponse,
  createGenerationProgressResponse,
} from "./signalr.factory";
