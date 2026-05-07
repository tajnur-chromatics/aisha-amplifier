import type {
  ArchiveConversationResponse,
  AishaConversation,
  AishaMessage,
  ConversationListItem,
  CreateConversationRequest,
  CreateConversationResponse,
  DeleteConversationResponse,
  UpdateConversationRequest,
} from "@/types/aisha-chat";
import { api } from "./api";

// Pagination metadata from response header
export interface PaginationInfo {
  currentPage: number;
  itemsPerPage: number;
  totalItems: number;
  totalPages: number;
}

// Paginated response wrapper
export interface PaginatedConversationsResponse {
  data: ConversationListItem[];
  pagination: PaginationInfo | null;
}

export class AishaConversationAPI {
  /**
   * Create a new conversation
   */
  static async createConversation(brandId: string, brandMode: boolean = true): Promise<CreateConversationResponse> {
    const request: CreateConversationRequest = {
      conversationTitle: null,
      brandId,
      brandMode,
    };

    const response = await api.post<CreateConversationResponse>("/AishaConversation/start", request);

    return response.data;
  }

  /**
   * Get all conversations with pagination
   * Returns both the conversation list and pagination metadata from the response header
   */
  static async getConversations(
    brandId: string,
    pageNumber: number = 1,
    pageSize: number = 15,
  ): Promise<PaginatedConversationsResponse> {
    const response = await api.get<ConversationListItem[]>("/AishaConversation", {
      params: {
        BrandId: brandId,
        PageNumber: pageNumber,
        PageSize: pageSize,
      },
    });

    // Parse pagination info from response header
    let pagination: PaginationInfo | null = null;
    const paginationHeader = response.headers["pagination"];
    const parsed = JSON.parse(paginationHeader);
    if (typeof parsed.currentPage === "number" && typeof parsed.totalPages === "number") {
      pagination = parsed as PaginationInfo;
    } else {
      console.error("Unexpected pagination shape:", parsed);
    }

    return {
      data: response.data,
      pagination,
    };
  }

  /**
   * Get a specific conversation by ID
   */
  static async getConversation(conversationId: number): Promise<AishaConversation> {
    const response = await api.get<AishaConversation>(`/AishaConversation/${conversationId}`);

    return response.data;
  }

  /**
   * Get messages for a conversation
   * @param conversationId - ID of the conversation
   * @param limit - Optional limit (omit to load all messages)
   */
  static async getConversationMessages(conversationId: number, limit?: number): Promise<AishaMessage[]> {
    const response = await api.get<AishaMessage[]>(`/AishaConversation/${conversationId}/messages`, {
      params: limit ? { limit } : undefined,
    });

    return response.data;
  }

  /**
   * Update conversation (title and/or status)
   */
  static async updateConversation(
    conversationId: number,
    title: string,
    brandId: string,
    status?: string,
  ): Promise<void> {
    const request: UpdateConversationRequest = {
      mustardConversationId: conversationId,
      conversationTitle: title,
      brandId,
      status,
    };

    await api.put("/AishaConversation", request);
  }

  /**
   * Delete a conversation
   */
  static async deleteConversation(conversationId: number): Promise<DeleteConversationResponse> {
    const response = await api.delete<DeleteConversationResponse>(`/AishaConversation/${conversationId}`);

    return response.data;
  }

  /**
   * Archive a conversation
   */
  static async archiveConversation(conversationId: number): Promise<ArchiveConversationResponse> {
    const response = await api.put<ArchiveConversationResponse>(`/AishaConversation/${conversationId}/archive`);

    return response.data;
  }

  /**
   * Update the brand mode flag for a conversation.
   * When enabled, the assistant tailors responses to the brand voice/style/context.
   */
  static async updateBrandMode(conversationId: number, brandMode: boolean): Promise<void> {
    await api.put(`/AishaConversation/${conversationId}/brand-mode`, {
      brandMode,
    });
  }

  /**
   * Update message caption and optionally the media URL
   */
  static async updateMessageCaption(bentoMessageId: number, caption: string, mediaUrl?: string): Promise<void> {
    await api.put("/MustardMessage", {
      mustardMessageId: bentoMessageId,
      caption,
      ...(mediaUrl && { mediaUrl }),
    });
  }
}
