"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useRef,
  ReactNode,
} from "react";
import { useParams } from "next/navigation";
import { AishaConversationAPI } from "@/services/aisha-conversation-api";
import type { PaginationInfo } from "@/services/aisha-conversation-api";
import type { ConversationListItem } from "@/types/aisha-chat";
import { toast } from "sonner";

const PAGE_SIZE = 15;

interface ConversationsContextValue {
  conversations: ConversationListItem[];
  isLoading: boolean;
  isLoadingMore: boolean;
  hasMore: boolean;
  error: string | null;
  loadConversations: () => Promise<void>;
  loadMoreConversations: () => Promise<void>;
  updateConversation: (
    id: number,
    title: string,
    brandId: string,
    status?: string
  ) => Promise<void>;
  deleteConversation: (id: number) => Promise<void>;
  archiveConversation: (id: number) => Promise<void>;
  refreshConversations: () => Promise<void>;
}

const ConversationsContext = createContext<ConversationsContextValue | null>(
  null
);

interface ConversationsProviderProps {
  children: ReactNode;
}

export function ConversationsProvider({ children }: ConversationsProviderProps) {
  const params = useParams();
  const brandId = params.brandId as string;
  const [conversations, setConversations] = useState<ConversationListItem[]>(
    []
  );
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [paginationInfo, setPaginationInfo] = useState<PaginationInfo | null>(
    null
  );

  // Track if we've done the initial load
  const hasLoadedRef = useRef(false);

  // Derived state: are there more pages to load?
  const hasMore = paginationInfo
    ? paginationInfo.currentPage < paginationInfo.totalPages
    : false;

  /**
   * Load conversations from API (initial load / reset)
   * Always fetches page 1 and replaces the entire list
   * Only shows loading state on initial load (when no conversations have been loaded yet)
   */
  const loadConversations = useCallback(async () => {
    try {
      // Only show loading indicator on the first load
      // Subsequent loads (e.g., after navigation) will be silent background refreshes
      if (!hasLoadedRef.current) {
        setIsLoading(true);
      }
      setError(null);

      const { data, pagination } = await AishaConversationAPI.getConversations(
        brandId,
        1,
        PAGE_SIZE
      );

      setConversations(data);
      setPaginationInfo(pagination);
      hasLoadedRef.current = true;
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to load conversations";
      setError(errorMessage);
      console.error("Load conversations error:", err);
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [brandId]);

  /**
   * Load next page of conversations and append to existing list
   */
  const loadMoreConversations = useCallback(async () => {
    if (!paginationInfo || !hasMore || isLoadingMore) return;

    const nextPage = paginationInfo.currentPage + 1;

    try {
      setIsLoadingMore(true);
      setError(null);

      const { data, pagination } = await AishaConversationAPI.getConversations(
        brandId,
        nextPage,
        PAGE_SIZE
      );

      setConversations((prev) => [...prev, ...data]);
      setPaginationInfo(pagination);
    } catch (err) {
      const errorMessage =
        err instanceof Error
          ? err.message
          : "Failed to load more conversations";
      setError(errorMessage);
      console.error("Load more conversations error:", err);
      toast.error(errorMessage);
    } finally {
      setIsLoadingMore(false);
    }
  }, [brandId, paginationInfo, hasMore, isLoadingMore]);

  /**
   * Refresh conversations — reloads from page 1
   */
  const refreshConversations = useCallback(async () => {
    await loadConversations();
  }, [loadConversations]);

  /**
   * Update conversation title and/or status
   */
  const updateConversation = useCallback(
    async (id: number, title: string, brandId: string, status?: string) => {
      // Optimistic update
      const previousConversations = [...conversations];
      setConversations((prev) =>
        prev.map((conv) =>
          conv.mustardConversationId === id
            ? {
                ...conv,
                conversationTitle: title,
                status: status || conv.status,
              }
            : conv
        )
      );

      try {
        await AishaConversationAPI.updateConversation(id, title, brandId, status);
        toast.success("Conversation updated successfully");

        // Refresh to get server state
        await refreshConversations();
      } catch (err) {
        // Rollback on error
        setConversations(previousConversations);

        const errorMessage =
          err instanceof Error
            ? err.message
            : "Failed to update conversation";
        setError(errorMessage);
        console.error("Update conversation error:", err);
        toast.error(errorMessage);
        throw err;
      }
    },
    [conversations, refreshConversations]
  );

  /**
   * Delete a conversation
   */
  const deleteConversation = useCallback(
    async (id: number) => {
      // Optimistic update
      const previousConversations = [...conversations];
      setConversations((prev) =>
        prev.filter((conv) => conv.mustardConversationId !== id)
      );

      try {
        await AishaConversationAPI.deleteConversation(id);
        toast.success("Conversation deleted successfully");
      } catch (err) {
        // Rollback on error
        setConversations(previousConversations);

        const errorMessage =
          err instanceof Error
            ? err.message
            : "Failed to delete conversation";
        setError(errorMessage);
        console.error("Delete conversation error:", err);
        toast.error(errorMessage);
        throw err;
      }
    },
    [conversations]
  );

  /**
   * Archive a conversation
   */
  const archiveConversation = useCallback(
    async (id: number) => {
      // Optimistic update
      const previousConversations = [...conversations];
      setConversations((prev) =>
        prev.filter((conv) => conv.mustardConversationId !== id)
      );

      try {
        await AishaConversationAPI.archiveConversation(id);
        toast.success("Conversation archived successfully");
      } catch (err) {
        // Rollback on error
        setConversations(previousConversations);

        const errorMessage =
          err instanceof Error
            ? err.message
            : "Failed to archive conversation";
        setError(errorMessage);
        console.error("Archive conversation error:", err);
        toast.error(errorMessage);
        throw err;
      }
    },
    [conversations]
  );

  return (
    <ConversationsContext.Provider
      value={{
        conversations,
        isLoading,
        isLoadingMore,
        hasMore,
        error,
        loadConversations,
        loadMoreConversations,
        updateConversation,
        deleteConversation,
        archiveConversation,
        refreshConversations,
      }}
    >
      {children}
    </ConversationsContext.Provider>
  );
}

export function useConversationsContext() {
  const context = useContext(ConversationsContext);
  if (!context) {
    throw new Error(
      "useConversationsContext must be used within a ConversationsProvider"
    );
  }
  return context;
}