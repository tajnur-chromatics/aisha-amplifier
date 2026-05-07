import { useState, useCallback } from "react";
import { AishaConversationAPI } from "@/services/aisha-conversation-api";
import type { ConversationListItem } from "@/types/aisha-chat";
import { toast } from "sonner";

interface UseConversationsReturn {
  conversations: ConversationListItem[];
  isLoading: boolean;
  error: string | null;
  loadConversations: (pageNumber?: number, pageSize?: number) => Promise<void>;
  updateConversation: (
    id: number,
    title: string,
    brandId: string,
    status?: string,
  ) => Promise<void>;
  deleteConversation: (id: number) => Promise<void>;
  archiveConversation: (id: number) => Promise<void>;
  refreshConversations: () => Promise<void>;
}

export function useConversations(brandId: string): UseConversationsReturn {
  const [conversations, setConversations] = useState<ConversationListItem[]>(
    [],
  );
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastLoadParams, setLastLoadParams] = useState<{
    pageNumber: number;
    pageSize: number;
  }>({
    pageNumber: 1,
    pageSize: 100,
  });

  /**
   * Load conversations from API
   */
  const loadConversations = useCallback(
    async (pageNumber: number = 1, pageSize: number = 100) => {
      try {
        setIsLoading(true);
        setError(null);

        const data = await AishaConversationAPI.getConversations(
          brandId,
          pageNumber,
          pageSize,
        );
        console.log({ data });
        setConversations(data.data);
        setLastLoadParams({ pageNumber, pageSize });
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Failed to load conversations";
        setError(errorMessage);
        console.error("Load conversations error:", err);
        toast.error(errorMessage);
      } finally {
        setIsLoading(false);
      }
    },
    [brandId],
  );

  /**
   * Refresh conversations with last used params
   */
  const refreshConversations = useCallback(async () => {
    await loadConversations(lastLoadParams.pageNumber, lastLoadParams.pageSize);
  }, [loadConversations, lastLoadParams]);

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
            : conv,
        ),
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
          err instanceof Error ? err.message : "Failed to update conversation";
        setError(errorMessage);
        console.error("Update conversation error:", err);
        toast.error(errorMessage);
        throw err;
      }
    },
    [conversations, refreshConversations],
  );

  /**
   * Delete a conversation
   */
  const deleteConversation = useCallback(
    async (id: number) => {
      // Optimistic update
      const previousConversations = [...conversations];
      setConversations((prev) =>
        prev.filter((conv) => conv.mustardConversationId !== id),
      );

      try {
        await AishaConversationAPI.deleteConversation(id);
        toast.success("Conversation deleted successfully");
      } catch (err) {
        // Rollback on error
        setConversations(previousConversations);

        const errorMessage =
          err instanceof Error ? err.message : "Failed to delete conversation";
        setError(errorMessage);
        console.error("Delete conversation error:", err);
        toast.error(errorMessage);
        throw err;
      }
    },
    [conversations],
  );

  /**
   * Archive a conversation
   */
  const archiveConversation = useCallback(
    async (id: number) => {
      // Optimistic update
      const previousConversations = [...conversations];
      setConversations((prev) =>
        prev.filter((conv) => conv.mustardConversationId !== id),
      );

      try {
        await AishaConversationAPI.archiveConversation(id);
        toast.success("Conversation archived successfully");
      } catch (err) {
        // Rollback on error
        setConversations(previousConversations);

        const errorMessage =
          err instanceof Error ? err.message : "Failed to archive conversation";
        setError(errorMessage);
        console.error("Archive conversation error:", err);
        toast.error(errorMessage);
        throw err;
      }
    },
    [conversations],
  );

  return {
    conversations,
    isLoading,
    error,
    loadConversations,
    updateConversation,
    deleteConversation,
    archiveConversation,
    refreshConversations,
  };
}
