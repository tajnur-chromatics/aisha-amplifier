/**
 * Conversations Context Tests
 *
 * Why this matters:
 * - Optimistic updates show instant feedback (conversation renamed, deleted)
 *   but if the API call fails, the UI must roll back to the previous state.
 *   If rollback breaks, users see ghost data - conversations that look
 *   deleted but reappear on refresh, or titles that revert silently.
 * - The delete/archive functions filter conversations from state immediately.
 *   If the filter predicate is wrong (e.g. uses wrong ID field), it removes
 *   the wrong conversation or nothing at all.
 * - loadMoreConversations appends to existing list. If it replaces instead
 *   of appending, infinite scroll loses all previous items.
 * - Error states must be set AND toasted. If only one happens, either the
 *   UI shows no error indicator, or the user gets a toast but the error
 *   state stays null (breaking error boundaries).
 */
import { act, renderHook, waitFor } from "@testing-library/react";
import React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

// Mock next/navigation
vi.mock("next/navigation", () => ({
  useParams: vi.fn(() => ({ brandId: "test-brand-123" })),
  useRouter: vi.fn(() => ({ push: vi.fn(), replace: vi.fn() })),
  usePathname: vi.fn(() => "/brand/test-brand-123/chat"),
  useSearchParams: vi.fn(() => new URLSearchParams()),
}));

// Mock AishaConversationAPI
vi.mock("@/services/aisha-conversation-api", () => ({
  AishaConversationAPI: {
    getConversations: vi.fn(),
    updateConversation: vi.fn(),
    deleteConversation: vi.fn(),
    archiveConversation: vi.fn(),
  },
}));

// Mock sonner
vi.mock("sonner", () => ({
  toast: {
    error: vi.fn(),
    success: vi.fn(),
  },
}));

import { toast } from "sonner";
import { AishaConversationAPI } from "@/services/aisha-conversation-api";
import type { ConversationListItem } from "@/types/aisha-chat";
import { ConversationsProvider, useConversationsContext } from "../conversations-context";

function createConversation(overrides: Partial<ConversationListItem> = {}): ConversationListItem {
  return {
    mustardConversationId: 1,
    conversationTitle: "Test Conversation",
    status: "active",
    brandId: "test-brand-123",
    createdAt: "2026-03-01T00:00:00Z",
    updatedAt: "2026-03-01T00:00:00Z",
    ...overrides,
  } as ConversationListItem;
}

function createPaginationResponse(conversations: ConversationListItem[], page = 1, totalPages = 1) {
  return {
    data: conversations,
    pagination: {
      currentPage: page,
      itemsPerPage: 15,
      totalItems: conversations.length,
      totalPages,
    },
  };
}

function wrapper({ children }: { children: React.ReactNode }) {
  return <ConversationsProvider>{children}</ConversationsProvider>;
}

describe("ConversationsContext", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("useConversationsContext outside provider", () => {
    it("throws when used outside ConversationsProvider", () => {
      // Suppress console.error for the expected error
      const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

      expect(() => {
        renderHook(() => useConversationsContext());
      }).toThrow("useConversationsContext must be used within a ConversationsProvider");

      consoleSpy.mockRestore();
    });
  });

  describe("loadConversations", () => {
    it("fetches conversations and sets them in state", async () => {
      const conversations = [
        createConversation({ mustardConversationId: 1, conversationTitle: "Chat 1" }),
        createConversation({ mustardConversationId: 2, conversationTitle: "Chat 2" }),
      ];
      vi.mocked(AishaConversationAPI.getConversations).mockResolvedValue(createPaginationResponse(conversations));

      const { result } = renderHook(() => useConversationsContext(), { wrapper });

      await act(async () => {
        await result.current.loadConversations();
      });

      expect(result.current.conversations).toHaveLength(2);
      expect(result.current.conversations[0].conversationTitle).toBe("Chat 1");
      expect(result.current.error).toBeNull();
    });

    it("shows loading state only on first load", async () => {
      vi.mocked(AishaConversationAPI.getConversations).mockResolvedValue(
        createPaginationResponse([createConversation()]),
      );

      const { result } = renderHook(() => useConversationsContext(), { wrapper });

      // First load should set isLoading
      const loadPromise = act(async () => {
        await result.current.loadConversations();
      });

      // After first load completes
      await loadPromise;
      expect(result.current.isLoading).toBe(false);

      // Second load - isLoading should NOT be set (silent background refresh)
      await act(async () => {
        await result.current.loadConversations();
      });
      expect(result.current.isLoading).toBe(false);
    });

    it("sets error state and shows toast on API failure", async () => {
      vi.mocked(AishaConversationAPI.getConversations).mockRejectedValue(new Error("Server exploded"));

      const { result } = renderHook(() => useConversationsContext(), { wrapper });

      await act(async () => {
        await result.current.loadConversations();
      });

      expect(result.current.error).toBe("Server exploded");
      expect(toast.error).toHaveBeenCalledWith("Server exploded");
    });

    it("handles non-Error exceptions gracefully", async () => {
      vi.mocked(AishaConversationAPI.getConversations).mockRejectedValue("string error");

      const { result } = renderHook(() => useConversationsContext(), { wrapper });

      await act(async () => {
        await result.current.loadConversations();
      });

      expect(result.current.error).toBe("Failed to load conversations");
    });
  });

  describe("loadMoreConversations", () => {
    it("appends next page to existing conversations", async () => {
      const page1 = [createConversation({ mustardConversationId: 1, conversationTitle: "First" })];
      const page2 = [createConversation({ mustardConversationId: 2, conversationTitle: "Second" })];

      vi.mocked(AishaConversationAPI.getConversations)
        .mockResolvedValueOnce(createPaginationResponse(page1, 1, 2))
        .mockResolvedValueOnce(createPaginationResponse(page2, 2, 2));

      const { result } = renderHook(() => useConversationsContext(), { wrapper });

      // Load first page
      await act(async () => {
        await result.current.loadConversations();
      });
      expect(result.current.conversations).toHaveLength(1);
      expect(result.current.hasMore).toBe(true);

      // Load second page - should APPEND, not replace
      await act(async () => {
        await result.current.loadMoreConversations();
      });
      expect(result.current.conversations).toHaveLength(2);
      expect(result.current.conversations[0].conversationTitle).toBe("First");
      expect(result.current.conversations[1].conversationTitle).toBe("Second");
      expect(result.current.hasMore).toBe(false);
    });

    it("does nothing when there are no more pages", async () => {
      vi.mocked(AishaConversationAPI.getConversations).mockResolvedValue(
        createPaginationResponse([createConversation()], 1, 1),
      );

      const { result } = renderHook(() => useConversationsContext(), { wrapper });

      await act(async () => {
        await result.current.loadConversations();
      });
      expect(result.current.hasMore).toBe(false);

      // Try to load more - should be a no-op
      await act(async () => {
        await result.current.loadMoreConversations();
      });

      // Only called once (initial load), not again
      expect(AishaConversationAPI.getConversations).toHaveBeenCalledTimes(1);
    });
  });

  describe("updateConversation - optimistic update with rollback", () => {
    it("updates conversation title optimistically before API responds", async () => {
      const conversations = [
        createConversation({
          mustardConversationId: 42,
          conversationTitle: "Original Title",
        }),
      ];
      vi.mocked(AishaConversationAPI.getConversations).mockResolvedValue(createPaginationResponse(conversations));

      // Make the update hang so we can inspect the optimistic state
      let resolveUpdate: () => void;
      vi.mocked(AishaConversationAPI.updateConversation).mockImplementation(
        () =>
          new Promise((resolve) => {
            resolveUpdate = resolve;
          }),
      );

      const { result } = renderHook(() => useConversationsContext(), { wrapper });

      await act(async () => {
        await result.current.loadConversations();
      });

      // Start update but don't await it
      let updatePromise: Promise<void>;
      act(() => {
        updatePromise = result.current.updateConversation(42, "New Title", "test-brand-123");
      });

      // Optimistic update should be visible immediately
      await waitFor(() => {
        expect(result.current.conversations[0].conversationTitle).toBe("New Title");
      });

      // Now resolve the API call
      await act(async () => {
        resolveUpdate!();
        // After resolve, it calls refreshConversations which calls getConversations again
        await updatePromise;
      });

      expect(toast.success).toHaveBeenCalledWith("Conversation updated successfully");
    });

    it("rolls back to previous state when API call fails", async () => {
      const conversations = [
        createConversation({
          mustardConversationId: 42,
          conversationTitle: "Original Title",
        }),
      ];
      vi.mocked(AishaConversationAPI.getConversations).mockResolvedValue(createPaginationResponse(conversations));
      vi.mocked(AishaConversationAPI.updateConversation).mockRejectedValue(new Error("Update failed"));

      const { result } = renderHook(() => useConversationsContext(), { wrapper });

      await act(async () => {
        await result.current.loadConversations();
      });

      // Attempt update - should fail and rollback
      await act(async () => {
        try {
          await result.current.updateConversation(42, "New Title", "test-brand-123");
        } catch {
          // Expected - updateConversation rethrows
        }
      });

      // Title should be rolled back to original
      expect(result.current.conversations[0].conversationTitle).toBe("Original Title");
      expect(toast.error).toHaveBeenCalledWith("Update failed");
      expect(result.current.error).toBe("Update failed");
    });

    it("updates status field when provided", async () => {
      const conversations = [
        createConversation({
          mustardConversationId: 42,
          status: "active",
        }),
      ];
      vi.mocked(AishaConversationAPI.getConversations).mockResolvedValue(createPaginationResponse(conversations));

      let resolveUpdate: () => void;
      vi.mocked(AishaConversationAPI.updateConversation).mockImplementation(
        () =>
          new Promise((resolve) => {
            resolveUpdate = resolve;
          }),
      );

      const { result } = renderHook(() => useConversationsContext(), { wrapper });

      await act(async () => {
        await result.current.loadConversations();
      });

      act(() => {
        result.current.updateConversation(42, "Same Title", "test-brand-123", "archived");
      });

      await waitFor(() => {
        expect(result.current.conversations[0].status).toBe("archived");
      });

      await act(async () => {
        resolveUpdate!();
      });
    });

    it("preserves original status when status is not provided", async () => {
      const conversations = [
        createConversation({
          mustardConversationId: 42,
          status: "active",
          conversationTitle: "Old",
        }),
      ];
      vi.mocked(AishaConversationAPI.getConversations).mockResolvedValue(createPaginationResponse(conversations));

      let resolveUpdate: () => void;
      vi.mocked(AishaConversationAPI.updateConversation).mockImplementation(
        () =>
          new Promise((resolve) => {
            resolveUpdate = resolve;
          }),
      );

      const { result } = renderHook(() => useConversationsContext(), { wrapper });

      await act(async () => {
        await result.current.loadConversations();
      });

      // Update title only, no status
      act(() => {
        result.current.updateConversation(42, "New Title", "test-brand-123");
      });

      await waitFor(() => {
        expect(result.current.conversations[0].conversationTitle).toBe("New Title");
        // Status should remain "active" - not undefined
        expect(result.current.conversations[0].status).toBe("active");
      });

      await act(async () => {
        resolveUpdate!();
      });
    });
  });

  describe("deleteConversation - optimistic delete with rollback", () => {
    it("removes conversation from list immediately", async () => {
      const conversations = [
        createConversation({ mustardConversationId: 1 }),
        createConversation({ mustardConversationId: 2 }),
      ];
      vi.mocked(AishaConversationAPI.getConversations).mockResolvedValue(createPaginationResponse(conversations));
      vi.mocked(AishaConversationAPI.deleteConversation).mockResolvedValue(undefined as never);

      const { result } = renderHook(() => useConversationsContext(), { wrapper });

      await act(async () => {
        await result.current.loadConversations();
      });
      expect(result.current.conversations).toHaveLength(2);

      await act(async () => {
        await result.current.deleteConversation(1);
      });

      // Only conversation 2 should remain
      expect(result.current.conversations).toHaveLength(1);
      expect(result.current.conversations[0].mustardConversationId).toBe(2);
      expect(toast.success).toHaveBeenCalledWith("Conversation deleted successfully");
    });

    it("rolls back when delete API call fails", async () => {
      const conversations = [
        createConversation({ mustardConversationId: 1, conversationTitle: "Keep Me" }),
        createConversation({ mustardConversationId: 2, conversationTitle: "Also Keep" }),
      ];
      vi.mocked(AishaConversationAPI.getConversations).mockResolvedValue(createPaginationResponse(conversations));
      vi.mocked(AishaConversationAPI.deleteConversation).mockRejectedValue(new Error("Delete forbidden"));

      const { result } = renderHook(() => useConversationsContext(), { wrapper });

      await act(async () => {
        await result.current.loadConversations();
      });

      await act(async () => {
        try {
          await result.current.deleteConversation(1);
        } catch {
          // Expected rethrow
        }
      });

      // Both conversations should be restored
      expect(result.current.conversations).toHaveLength(2);
      expect(toast.error).toHaveBeenCalledWith("Delete forbidden");
    });

    it("handles deleting a non-existent conversation ID gracefully", async () => {
      const conversations = [createConversation({ mustardConversationId: 1 })];
      vi.mocked(AishaConversationAPI.getConversations).mockResolvedValue(createPaginationResponse(conversations));
      vi.mocked(AishaConversationAPI.deleteConversation).mockResolvedValue(undefined as never);

      const { result } = renderHook(() => useConversationsContext(), { wrapper });

      await act(async () => {
        await result.current.loadConversations();
      });

      // Delete ID 999 which doesn't exist in the list
      await act(async () => {
        await result.current.deleteConversation(999);
      });

      // Original conversation should still be there (filter found nothing to remove)
      expect(result.current.conversations).toHaveLength(1);
    });
  });

  describe("archiveConversation - optimistic archive with rollback", () => {
    it("removes conversation from list on archive", async () => {
      const conversations = [
        createConversation({ mustardConversationId: 1 }),
        createConversation({ mustardConversationId: 2 }),
      ];
      vi.mocked(AishaConversationAPI.getConversations).mockResolvedValue(createPaginationResponse(conversations));
      vi.mocked(AishaConversationAPI.archiveConversation).mockResolvedValue(undefined as never);

      const { result } = renderHook(() => useConversationsContext(), { wrapper });

      await act(async () => {
        await result.current.loadConversations();
      });

      await act(async () => {
        await result.current.archiveConversation(1);
      });

      expect(result.current.conversations).toHaveLength(1);
      expect(result.current.conversations[0].mustardConversationId).toBe(2);
      expect(toast.success).toHaveBeenCalledWith("Conversation archived successfully");
    });

    it("rolls back when archive API call fails", async () => {
      const conversations = [createConversation({ mustardConversationId: 1 })];
      vi.mocked(AishaConversationAPI.getConversations).mockResolvedValue(createPaginationResponse(conversations));
      vi.mocked(AishaConversationAPI.archiveConversation).mockRejectedValue(new Error("Archive failed"));

      const { result } = renderHook(() => useConversationsContext(), { wrapper });

      await act(async () => {
        await result.current.loadConversations();
      });

      await act(async () => {
        try {
          await result.current.archiveConversation(1);
        } catch {
          // Expected rethrow
        }
      });

      // Should be rolled back
      expect(result.current.conversations).toHaveLength(1);
      expect(toast.error).toHaveBeenCalledWith("Archive failed");
    });
  });

  describe("hasMore derived state", () => {
    it("returns false when no pagination info exists", () => {
      const { result } = renderHook(() => useConversationsContext(), { wrapper });
      // Before any load, paginationInfo is null
      expect(result.current.hasMore).toBe(false);
    });

    it("returns true when currentPage < totalPages", async () => {
      vi.mocked(AishaConversationAPI.getConversations).mockResolvedValue(
        createPaginationResponse([createConversation()], 1, 3),
      );

      const { result } = renderHook(() => useConversationsContext(), { wrapper });

      await act(async () => {
        await result.current.loadConversations();
      });

      expect(result.current.hasMore).toBe(true);
    });

    it("returns false when on the last page", async () => {
      vi.mocked(AishaConversationAPI.getConversations).mockResolvedValue(
        createPaginationResponse([createConversation()], 3, 3),
      );

      const { result } = renderHook(() => useConversationsContext(), { wrapper });

      await act(async () => {
        await result.current.loadConversations();
      });

      expect(result.current.hasMore).toBe(false);
    });
  });
});
