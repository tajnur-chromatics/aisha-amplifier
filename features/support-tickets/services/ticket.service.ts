/**
 * Support Ticket API service
 * All ticket-related API calls using centralized axios instance
 */
import { api } from "@/services/api";
import {
  CreateTicketRequest,
  Ticket,
  TicketOperationResponse,
  TicketPagination,
  TicketsQueryParams,
  UpdateTicketRequest,
  UpdateTicketStatusRequest,
} from "../types";

const BASE_URL = "/Ticket";

/**
 * Parse pagination header from response
 */
function parsePaginationHeader(header: string | undefined): TicketPagination {
  if (!header) {
    return {
      currentPage: 1,
      itemsPerPage: 10,
      totalItems: 0,
      totalPages: 0,
    };
  }

  try {
    return JSON.parse(header);
  } catch {
    return {
      currentPage: 1,
      itemsPerPage: 10,
      totalItems: 0,
      totalPages: 0,
    };
  }
}

/**
 * Get all tickets with filtering and pagination
 * GET /Ticket
 */
export const getTickets = async (
  params?: TicketsQueryParams,
): Promise<{
  data: Ticket[];
  pagination: TicketPagination;
}> => {
  const response = await api.get<Ticket[]>(BASE_URL, {
    params: {
      UserId: params?.UserId,
      Title: params?.Title,
      Priority: params?.Priority,
      Status: params?.Status,
      Category: params?.Category,
      PageNumber: params?.PageNumber || 1,
      PageSize: params?.PageSize || 10,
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
 * Get a single ticket by ID
 * GET /Ticket/{id}
 */
export const getTicketById = async (ticketId: number): Promise<Ticket> => {
  const response = await api.get<Ticket>(`${BASE_URL}/${ticketId}`);
  return response.data;
};

/**
 * Create a new support ticket
 * POST /Ticket
 */
export const createTicket = async (request: CreateTicketRequest): Promise<TicketOperationResponse> => {
  const response = await api.post<TicketOperationResponse>(BASE_URL, request);
  return response.data;
};

/**
 * Update an existing ticket
 * PUT /Ticket
 */
export const updateTicket = async (request: UpdateTicketRequest): Promise<void> => {
  await api.put(BASE_URL, request);
};

/**
 * Delete a ticket
 * DELETE /Ticket/{id}
 */
export const deleteTicket = async (ticketId: number): Promise<void> => {
  await api.delete(`${BASE_URL}/${ticketId}`);
};

/**
 * Update ticket status
 * PATCH /Ticket/update-status
 */
export const updateTicketStatus = async (request: UpdateTicketStatusRequest): Promise<Ticket> => {
  const response = await api.patch<Ticket>(`${BASE_URL}/update-status`, request);
  return response.data;
};
