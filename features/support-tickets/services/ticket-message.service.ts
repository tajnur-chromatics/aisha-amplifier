/**
 * Ticket Message API service
 * Handles all /TicketMessage endpoints
 */
import { api } from "@/services/api";
import type {
  CreateTicketMessageRequest,
  TicketMessage,
  TicketMessagesQueryParams,
  TicketOperationResponse,
  TicketPagination,
  UpdateTicketMessageRequest,
} from "../types";

const BASE_URL = "/TicketMessage";

/**
 * Helper to parse pagination header from response
 */
function parsePaginationHeader(header: string | undefined): TicketPagination {
  if (!header) {
    return {
      currentPage: 1,
      itemsPerPage: 10,
      totalItems: 0,
      totalPages: 1,
    };
  }

  try {
    return JSON.parse(header);
  } catch {
    return {
      currentPage: 1,
      itemsPerPage: 10,
      totalItems: 0,
      totalPages: 1,
    };
  }
}

/**
 * Get all messages for a specific ticket with pagination
 * GET /TicketMessage
 */
export const getTicketMessages = async (
  params: TicketMessagesQueryParams,
): Promise<{
  data: TicketMessage[];
  pagination: TicketPagination;
}> => {
  const response = await api.get<TicketMessage[]>(BASE_URL, {
    params: {
      TicketId: params.TicketId,
      PageNumber: params.PageNumber || 1,
      PageSize: params.PageSize || 10,
    },
  });

  const paginationHeader = response.headers["pagination"];
  const parsedPagination = parsePaginationHeader(paginationHeader);

  return {
    data: response.data,
    pagination: parsedPagination,
  };
};

/**
 * Get a single ticket message by ID
 * GET /TicketMessage/{id}
 */
export const getTicketMessageById = async (messageId: number): Promise<TicketMessage> => {
  const response = await api.get<TicketMessage>(`${BASE_URL}/${messageId}`);
  return response.data;
};

/**
 * Create a new ticket message
 * POST /TicketMessage
 */
export const createTicketMessage = async (request: CreateTicketMessageRequest): Promise<TicketOperationResponse> => {
  const response = await api.post<TicketOperationResponse>(BASE_URL, request);
  return response.data;
};

/**
 * Update an existing ticket message
 * PUT /TicketMessage
 */
export const updateTicketMessage = async (request: UpdateTicketMessageRequest): Promise<void> => {
  await api.put(BASE_URL, request);
};

/**
 * Delete a ticket message
 * DELETE /TicketMessage/{id}
 */
export const deleteTicketMessage = async (messageId: number): Promise<void> => {
  await api.delete(`${BASE_URL}/${messageId}`);
};

/**
 * Mark a ticket message as seen
 * PATCH /TicketMessage/{ticketMessageId}/seen
 */
export const markTicketMessageAsSeen = async (messageId: number): Promise<void> => {
  await api.patch(`${BASE_URL}/${messageId}/seen`);
};
