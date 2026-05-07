/**
 * Testing Infrastructure - Central Entry Point
 *
 * Import everything from here:
 *
 *   import { renderWithProviders, screen, createAuthUser, createBrand } from "@/testing";
 *
 * For MSW server (to override handlers per-test):
 *
 *   import { server } from "@/testing/msw";
 */

// Test utilities
export {
  renderWithProviders,
  screen,
  waitFor,
  within,
  act,
  setupAuthMock,
  setupBrandMock,
  createTestQueryClient,
  type RenderWithProvidersOptions,
} from "./utils";

// Data factories
export {
  // Auth
  createAuthUser,
  createAdminUser,
  createSuperAdminUser,
  createUnauthenticatedState,
  createAuthenticatedState,
  createLoadingAuthState,
  createServerErrorAuthState,
  // Brand
  createBrand,
  createManualBrand,
  createAutoBrand,
  createInactiveBrand,
  createBrandRequest,
  createBrandResponse,
  createConnectedPage,
  createUserSocialToken,
  createPaginationHeader,
  // Conversations
  createConversation,
  createConversationListItem,
  createAishaMessage,
  createUserMessage,
  createChatMessage,
  createCreateConversationResponse,
  createConversationList,
  // SignalR events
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
} from "./factories";

// Mocks
export { MockSignalRService } from "./mocks/signalr-service.mock";
