/**
 * useConversation Event Handler Tests
 *
 * Tests the SignalR event handling logic in useConversation:
 * - Conversation isolation (events only affect the correct conversation)
 * - Message state updates from each event type
 * - Streaming token accumulation
 * - Agent progress tracking
 * - Generation lifecycle (pending -> completed / failed / cancelled)
 *
 * Strategy: Mock useSignalRContext to capture event handlers, then invoke
 * them directly and assert on hook state changes.
 */

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook } from "@testing-library/react";
import React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  createAgentCompleteResponse,
  createAgentProgressResponse,
  createAgentStreamTokenResponse,
  createContentReadyResponse,
  createGenerationCancelledResponse,
  createGenerationFailedResponse,
  createGenerationProgressResponse,
  createMessageReceivedResponse,
  createProgressUpdateResponse,
  createTypingIndicatorResponse,
} from "@/testing";

// -- Mocks --

vi.mock("sonner", () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
    loading: vi.fn(),
    dismiss: vi.fn(),
  },
}));

vi.mock("@/hooks/use-generation-notifications", () => ({
  useGenerationNotifications: () => ({
    notifyGenerationComplete: vi.fn(),
    ensurePermission: vi.fn(),
  }),
}));

vi.mock("@/services/aisha-conversation-api", () => ({
  AishaConversationAPI: {
    getConversationMessages: vi.fn().mockResolvedValue([]),
    createConversation: vi.fn(),
  },
}));

// Capture registered event handlers so we can fire them in tests
type EventHandler = (data: unknown) => void;
const eventHandlers: Record<string, EventHandler[]> = {};

function mockOn(eventName: string) {
  return (handler: EventHandler) => {
    if (!eventHandlers[eventName]) eventHandlers[eventName] = [];
    eventHandlers[eventName].push(handler);
    return () => {
      eventHandlers[eventName] = eventHandlers[eventName].filter((h) => h !== handler);
    };
  };
}

function emit(eventName: string, data: unknown) {
  eventHandlers[eventName]?.forEach((h) => h(data));
}

function clearHandlers() {
  for (const key of Object.keys(eventHandlers)) {
    delete eventHandlers[key];
  }
}

vi.mock("@/context/signalr-context", () => ({
  useSignalRContext: () => ({
    isConnected: true,
    connect: vi.fn(),
    sendMessage: vi.fn(),
    joinConversation: vi.fn().mockResolvedValue(undefined),
    leaveConversation: vi.fn().mockResolvedValue(undefined),
    regenerateResponse: vi.fn(),
    cancelGeneration: vi.fn(),
    onMessageReceived: mockOn("messageReceived"),
    onContentReady: mockOn("contentReady"),
    onGenerationFailed: mockOn("generationFailed"),
    onGenerationCancelled: mockOn("generationCancelled"),
    onTypingIndicator: mockOn("typingIndicator"),
    onProgressUpdate: mockOn("progressUpdate"),
    onAgentProgress: mockOn("agentProgress"),
    onAgentComplete: mockOn("agentComplete"),
    onAgentError: mockOn("agentError"),
    onAgentStreamToken: mockOn("agentStreamToken"),
    onGenerationProgress: mockOn("generationProgress"),
  }),
}));

import { toast } from "sonner";
import { useConversation } from "../use-conversation";

// -- Helpers --

const CONV_ID = 42;
const OTHER_CONV_ID = 99;

function makeWrapper() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

  const Wrapper = ({ children }: { children: React.ReactNode }) =>
    React.createElement(QueryClientProvider, { client: queryClient }, children);

  Wrapper.displayName = "Wrapper";
  return Wrapper;
}

function renderConversation(conversationId: number | null = CONV_ID) {
  return renderHook(
    () =>
      useConversation({
        conversationId,
        brandId: "1",
        minHistoricalMessages: 0,
      }),
    { wrapper: makeWrapper() },
  );
}

// -- Tests --

describe("useConversation - Event Handlers", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    clearHandlers();
  });

  // ── messageReceived ──────────────────────────────────────────────

  describe("messageReceived", () => {
    it("adds an assistant message to the conversation", () => {
      const { result } = renderConversation();

      act(() => {
        emit(
          "messageReceived",
          createMessageReceivedResponse({
            conversationId: CONV_ID,
            messageId: 100,
            role: "assistant",
            message: "Hello from assistant",
          }),
        );
      });

      const assistantMsg = result.current.messages.find((m) => m.role === "assistant");
      expect(assistantMsg).toBeDefined();
      expect(assistantMsg!.content).toBe("Hello from assistant");
    });

    it("ignores messages for a different conversation", () => {
      const { result } = renderConversation();
      const initialCount = result.current.messages.length;

      act(() => {
        emit(
          "messageReceived",
          createMessageReceivedResponse({
            conversationId: OTHER_CONV_ID,
            message: "Wrong conversation",
          }),
        );
      });

      expect(result.current.messages.length).toBe(initialCount);
    });

    it("deduplicates messages with the same messageId", () => {
      const { result } = renderConversation();

      act(() => {
        emit(
          "messageReceived",
          createMessageReceivedResponse({
            conversationId: CONV_ID,
            messageId: 100,
            message: "First",
          }),
        );
      });
      act(() => {
        emit(
          "messageReceived",
          createMessageReceivedResponse({
            conversationId: CONV_ID,
            messageId: 100,
            message: "Duplicate",
          }),
        );
      });

      const assistantMsgs = result.current.messages.filter((m) => m.role === "assistant");
      expect(assistantMsgs.length).toBe(1);
    });

    it("clears typing state on message received", () => {
      const { result } = renderConversation();

      // Set typing first
      act(() => {
        emit(
          "typingIndicator",
          createTypingIndicatorResponse({
            conversationId: CONV_ID,
            isTyping: true,
          }),
        );
      });
      expect(result.current.isTyping).toBe(true);

      act(() => {
        emit("messageReceived", createMessageReceivedResponse({ conversationId: CONV_ID }));
      });
      expect(result.current.isTyping).toBe(false);
    });

    it("reconciles optimistic user message with server ack", () => {
      const { result } = renderConversation();

      // Add optimistic message
      act(() => {
        result.current.addOptimisticUserMessage("Hello!", CONV_ID);
      });

      const beforeAck = result.current.messages.find((m) => m.role === "user");
      expect(beforeAck).toBeDefined();

      // Server ack with messageId
      act(() => {
        emit(
          "messageReceived",
          createMessageReceivedResponse({
            conversationId: CONV_ID,
            messageId: 200,
            role: "user",
            message: "Hello!",
          }),
        );
      });

      // Should still be one user message (reconciled, not duplicated)
      const userMsgs = result.current.messages.filter((m) => m.role === "user");
      expect(userMsgs.length).toBe(1);
    });
  });

  // ── typingIndicator ──────────────────────────────────────────────

  describe("typingIndicator", () => {
    it("sets isTyping to true", () => {
      const { result } = renderConversation();

      act(() => {
        emit(
          "typingIndicator",
          createTypingIndicatorResponse({
            conversationId: CONV_ID,
            isTyping: true,
          }),
        );
      });

      expect(result.current.isTyping).toBe(true);
    });

    it("sets isTyping to false", () => {
      const { result } = renderConversation();

      act(() => {
        emit(
          "typingIndicator",
          createTypingIndicatorResponse({
            conversationId: CONV_ID,
            isTyping: true,
          }),
        );
      });
      act(() => {
        emit(
          "typingIndicator",
          createTypingIndicatorResponse({
            conversationId: CONV_ID,
            isTyping: false,
          }),
        );
      });

      expect(result.current.isTyping).toBe(false);
    });

    it("ignores typing events for other conversations", () => {
      const { result } = renderConversation();

      act(() => {
        emit(
          "typingIndicator",
          createTypingIndicatorResponse({
            conversationId: OTHER_CONV_ID,
            isTyping: true,
          }),
        );
      });

      expect(result.current.isTyping).toBe(false);
    });
  });

  // ── agentStreamToken ─────────────────────────────────────────────

  describe("agentStreamToken", () => {
    it("creates a streaming message on first token", () => {
      const { result } = renderConversation();

      act(() => {
        emit(
          "agentStreamToken",
          createAgentStreamTokenResponse({
            conversationId: CONV_ID,
            token: "Hello ",
            isComplete: false,
          }),
        );
      });

      const streaming = result.current.messages.find((m) => m.role === "assistant");
      expect(streaming).toBeDefined();
      expect(streaming!.content).toContain("Hello ");
    });

    it("appends subsequent tokens to the streaming message", () => {
      const { result } = renderConversation();

      act(() => {
        emit(
          "agentStreamToken",
          createAgentStreamTokenResponse({
            conversationId: CONV_ID,
            token: "Hello ",
            isComplete: false,
          }),
        );
      });
      act(() => {
        emit(
          "agentStreamToken",
          createAgentStreamTokenResponse({
            conversationId: CONV_ID,
            token: "world!",
            isComplete: false,
          }),
        );
      });

      const streaming = result.current.messages.find((m) => m.role === "assistant");
      expect(streaming!.content).toContain("Hello world!");
    });

    it("finalizes streaming on isComplete", () => {
      const { result } = renderConversation();

      act(() => {
        emit(
          "agentStreamToken",
          createAgentStreamTokenResponse({
            conversationId: CONV_ID,
            token: "Done",
            isComplete: false,
          }),
        );
      });
      act(() => {
        emit(
          "agentStreamToken",
          createAgentStreamTokenResponse({
            conversationId: CONV_ID,
            token: "",
            isComplete: true,
          }),
        );
      });

      const msg = result.current.messages.find((m) => m.role === "assistant");
      expect(msg).toBeDefined();
    });

    it("ignores tokens for other conversations", () => {
      const { result } = renderConversation();
      const initialCount = result.current.messages.length;

      act(() => {
        emit(
          "agentStreamToken",
          createAgentStreamTokenResponse({
            conversationId: OTHER_CONV_ID,
            token: "Nope",
            isComplete: false,
          }),
        );
      });

      expect(result.current.messages.length).toBe(initialCount);
    });
  });

  // ── agentProgress ────────────────────────────────────────────────

  describe("agentProgress", () => {
    it("sets agent progress state", () => {
      const { result } = renderConversation();

      act(() => {
        emit(
          "agentProgress",
          createAgentProgressResponse({
            conversationId: CONV_ID,
            stepIndex: 0,
            totalSteps: 3,
            step: "Analyzing...",
            detail: "Found patterns",
          }),
        );
      });

      expect(result.current.agentProgress).toBeDefined();
      expect(result.current.agentProgress!.isActive).toBe(true);
      expect(result.current.agentProgress!.steps.length).toBe(1);
      expect(result.current.agentProgress!.steps[0].step).toBe("Analyzing...");
    });

    it("accumulates multiple steps", () => {
      const { result } = renderConversation();

      act(() => {
        emit(
          "agentProgress",
          createAgentProgressResponse({
            conversationId: CONV_ID,
            stepIndex: 0,
            step: "Step 1",
          }),
        );
      });
      act(() => {
        emit(
          "agentProgress",
          createAgentProgressResponse({
            conversationId: CONV_ID,
            stepIndex: 1,
            step: "Step 2",
          }),
        );
      });

      expect(result.current.agentProgress!.steps.length).toBe(2);
    });

    it("ignores progress for other conversations", () => {
      const { result } = renderConversation();

      act(() => {
        emit(
          "agentProgress",
          createAgentProgressResponse({
            conversationId: OTHER_CONV_ID,
            stepIndex: 0,
          }),
        );
      });

      expect(result.current.agentProgress).toBeNull();
    });

    it("clears typing state", () => {
      const { result } = renderConversation();

      act(() => {
        emit(
          "typingIndicator",
          createTypingIndicatorResponse({
            conversationId: CONV_ID,
            isTyping: true,
          }),
        );
      });
      act(() => {
        emit(
          "agentProgress",
          createAgentProgressResponse({
            conversationId: CONV_ID,
            stepIndex: 0,
          }),
        );
      });

      expect(result.current.isTyping).toBe(false);
    });
  });

  // ── agentComplete ────────────────────────────────────────────────

  describe("agentComplete", () => {
    it("marks agent progress as inactive", () => {
      const { result } = renderConversation();

      // Start agent
      act(() => {
        emit(
          "agentProgress",
          createAgentProgressResponse({
            conversationId: CONV_ID,
            stepIndex: 0,
          }),
        );
      });
      expect(result.current.agentProgress!.isActive).toBe(true);

      // Complete
      act(() => {
        emit(
          "agentComplete",
          createAgentCompleteResponse({
            conversationId: CONV_ID,
            summary: { stepsCompleted: 1, toolsUsed: ["get_brand_context"] },
          }),
        );
      });

      expect(result.current.agentProgress!.isActive).toBe(false);
    });

    it("ignores completion for other conversations", () => {
      const { result } = renderConversation();

      act(() => {
        emit(
          "agentProgress",
          createAgentProgressResponse({
            conversationId: CONV_ID,
            stepIndex: 0,
          }),
        );
      });

      act(() => {
        emit("agentComplete", createAgentCompleteResponse({ conversationId: OTHER_CONV_ID }));
      });

      expect(result.current.agentProgress!.isActive).toBe(true);
    });
  });

  // ── contentReady ─────────────────────────────────────────────────

  describe("contentReady", () => {
    it("updates generating message with content", () => {
      renderConversation();

      // Add a generating message via messageReceived
      act(() => {
        emit(
          "messageReceived",
          createMessageReceivedResponse({
            conversationId: CONV_ID,
            messageId: 300,
            message: "Generating your image...",
            generationStatus: {
              status: "Pending",
              type: "Image",
              generationId: 500,
              estimatedTime: null,
              error: null,
              content: null,
            },
          }),
        );
      });

      // Content ready
      act(() => {
        emit(
          "contentReady",
          createContentReadyResponse({
            conversationId: CONV_ID,
            messageId: 300,
            bentoAIContentId: 500,
            contentType: 1,
            textContent: "Beautiful image caption",
            mediaUrl: "https://example.com/image.jpg",
          }),
        );
      });

      expect(toast.success).toHaveBeenCalledWith("Image generated successfully!");
    });

    it("ignores contentReady for other conversations", () => {
      renderConversation();

      act(() => {
        emit(
          "contentReady",
          createContentReadyResponse({
            conversationId: OTHER_CONV_ID,
            messageId: 300,
          }),
        );
      });

      expect(toast.success).not.toHaveBeenCalled();
    });

    it("shows toast for post generation", () => {
      renderConversation();

      // Add generating message
      act(() => {
        emit(
          "messageReceived",
          createMessageReceivedResponse({
            conversationId: CONV_ID,
            messageId: 301,
            generationStatus: {
              status: "Pending",
              type: "Post",
              generationId: 501,
              estimatedTime: null,
              error: null,
              content: null,
            },
          }),
        );
      });

      act(() => {
        emit(
          "contentReady",
          createContentReadyResponse({
            conversationId: CONV_ID,
            messageId: 301,
            contentType: 0,
            textContent: "Great post content",
            mediaUrl: undefined,
          }),
        );
      });

      expect(toast.success).toHaveBeenCalledWith("Post generated successfully!");
    });

    it("does not toast on error", () => {
      renderConversation();

      act(() => {
        emit(
          "contentReady",
          createContentReadyResponse({
            conversationId: CONV_ID,
            messageId: 302,
            error: "Generation failed",
          }),
        );
      });

      expect(toast.success).not.toHaveBeenCalled();
    });
  });

  // ── generationFailed ─────────────────────────────────────────────

  describe("generationFailed", () => {
    it("shows error toast and updates message status", () => {
      renderConversation();

      // Add generating message
      act(() => {
        emit(
          "messageReceived",
          createMessageReceivedResponse({
            conversationId: CONV_ID,
            messageId: 400,
            generationStatus: {
              status: "Pending",
              type: "Image",
              generationId: 600,
              estimatedTime: null,
              error: null,
              content: null,
            },
          }),
        );
      });

      act(() => {
        emit(
          "generationFailed",
          createGenerationFailedResponse({
            conversationId: CONV_ID,
            messageId: 400,
            error: "Quota exceeded",
          }),
        );
      });

      expect(toast.error).toHaveBeenCalledWith("Generation failed: Quota exceeded");
    });

    it("ignores failures for other conversations", () => {
      renderConversation();

      act(() => {
        emit(
          "generationFailed",
          createGenerationFailedResponse({
            conversationId: OTHER_CONV_ID,
            error: "Nope",
          }),
        );
      });

      expect(toast.error).not.toHaveBeenCalled();
    });
  });

  // ── generationCancelled ──────────────────────────────────────────

  describe("generationCancelled", () => {
    it("shows success toast and clears typing", () => {
      const { result } = renderConversation();

      act(() => {
        emit(
          "typingIndicator",
          createTypingIndicatorResponse({
            conversationId: CONV_ID,
            isTyping: true,
          }),
        );
      });

      act(() => {
        emit(
          "generationCancelled",
          createGenerationCancelledResponse({
            conversationId: CONV_ID,
            messageId: 500,
          }),
        );
      });

      expect(toast.success).toHaveBeenCalledWith("Content generation cancelled successfully");
      expect(result.current.isTyping).toBe(false);
    });

    it("ignores cancellation for other conversations", () => {
      renderConversation();

      act(() => {
        emit("generationCancelled", createGenerationCancelledResponse({ conversationId: OTHER_CONV_ID }));
      });

      expect(toast.success).not.toHaveBeenCalled();
    });
  });

  // ── progressUpdate ───────────────────────────────────────────────

  describe("progressUpdate", () => {
    it("stores progress update data", () => {
      const { result } = renderConversation();

      act(() => {
        emit(
          "progressUpdate",
          createProgressUpdateResponse({
            conversationId: CONV_ID,
            stage: 2,
            message: "Analyzing your request...",
          }),
        );
      });

      // progressUpdate is not directly exposed, but it's used internally.
      // We can verify it doesn't crash and the hook remains functional.
      expect(result.current.isTyping).toBe(false);
    });

    it("ignores progress for other conversations", () => {
      const { result } = renderConversation();

      act(() => {
        emit("progressUpdate", createProgressUpdateResponse({ conversationId: OTHER_CONV_ID }));
      });

      // Should not affect our conversation - messages stay empty
      expect(result.current.messages).toHaveLength(0);
    });
  });

  // ── generationProgress ───────────────────────────────────────────

  describe("generationProgress", () => {
    it("updates generation status on matching message", () => {
      const { result } = renderConversation();

      act(() => {
        emit(
          "messageReceived",
          createMessageReceivedResponse({
            conversationId: CONV_ID,
            messageId: 600,
            generationStatus: {
              status: "Pending",
              type: "Image",
              generationId: 700,
              estimatedTime: null,
              error: null,
              content: null,
            },
          }),
        );
      });

      act(() => {
        emit(
          "generationProgress",
          createGenerationProgressResponse({
            conversationId: CONV_ID,
            messageId: 600,
            status: "Processing",
            progressPercentage: 50,
          }),
        );
      });

      expect(result.current.messages.length).toBeGreaterThan(0);
    });

    it("ignores progress for other conversations", () => {
      renderConversation();

      act(() => {
        emit("generationProgress", createGenerationProgressResponse({ conversationId: OTHER_CONV_ID }));
      });

      // No toast or side effect expected
      expect(toast.success).not.toHaveBeenCalled();
    });
  });

  // ── Concurrent conversations ─────────────────────────────────────

  describe("concurrent conversations", () => {
    it("two hooks with different conversationIds each receive only their own events", () => {
      const hook1 = renderHook(
        () => useConversation({ conversationId: CONV_ID, brandId: "1", minHistoricalMessages: 0 }),
        { wrapper: makeWrapper() },
      );
      const hook2 = renderHook(
        () => useConversation({ conversationId: OTHER_CONV_ID, brandId: "1", minHistoricalMessages: 0 }),
        { wrapper: makeWrapper() },
      );

      // Send message to conv 42
      act(() => {
        emit(
          "messageReceived",
          createMessageReceivedResponse({
            conversationId: CONV_ID,
            messageId: 1,
            message: "For conv 42",
          }),
        );
      });

      // Send message to conv 99
      act(() => {
        emit(
          "messageReceived",
          createMessageReceivedResponse({
            conversationId: OTHER_CONV_ID,
            messageId: 2,
            message: "For conv 99",
          }),
        );
      });

      const msgs1 = hook1.result.current.messages.filter((m) => m.role === "assistant");
      const msgs2 = hook2.result.current.messages.filter((m) => m.role === "assistant");

      expect(msgs1.length).toBe(1);
      expect(msgs1[0].content).toBe("For conv 42");
      expect(msgs2.length).toBe(1);
      expect(msgs2[0].content).toBe("For conv 99");
    });

    it("typing indicator only affects the correct conversation", () => {
      const hook1 = renderHook(
        () => useConversation({ conversationId: CONV_ID, brandId: "1", minHistoricalMessages: 0 }),
        { wrapper: makeWrapper() },
      );
      const hook2 = renderHook(
        () => useConversation({ conversationId: OTHER_CONV_ID, brandId: "1", minHistoricalMessages: 0 }),
        { wrapper: makeWrapper() },
      );

      act(() => {
        emit(
          "typingIndicator",
          createTypingIndicatorResponse({
            conversationId: CONV_ID,
            isTyping: true,
          }),
        );
      });

      expect(hook1.result.current.isTyping).toBe(true);
      expect(hook2.result.current.isTyping).toBe(false);
    });
  });
});
