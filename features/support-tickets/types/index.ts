/**
 * Support Ticket types and enums
 * Matches backend API contract for /Ticket endpoints
 */

/**
 * Ticket priority levels
 * Backend enum: TicketPriority (starts at 1, increments sequentially)
 */
export enum TicketPriority {
  Low = 1,
  Medium = 2,
  High = 3,
}

/**
 * Ticket status values
 * Backend enum: TicketStatus (starts at 1, increments sequentially)
 */
export enum TicketStatus {
  Open = 1,
  InProgress = 2,
  Resolved = 3,
  Closed = 4,
  Reopened = 5,
}

/**
 * Ticket category values
 * Backend enum: TicketCategory (starts at 1, increments sequentially)
 */
export enum TicketCategory {
  Bug = 1,
  FeatureRequest = 2,
  ProjectProcessingIssue = 3,
  BillingIssue = 4,
  GeneralInquiry = 5,
}

/**
 * Pagination header from response headers
 */
export interface TicketPagination {
  currentPage: number;
  itemsPerPage: number;
  totalItems: number;
  totalPages: number;
}

/**
 * Query parameters for listing tickets
 */
export interface TicketsQueryParams {
  UserId?: number;
  Title?: string;
  Priority?: TicketPriority;
  Status?: TicketStatus;
  Category?: TicketCategory;
  PageNumber?: number;
  PageSize?: number;
}

/**
 * Ticket entity returned from API
 */
export interface Ticket {
  ticketId: number;
  title: string;
  description: string;
  priority: TicketPriority;
  status: TicketStatus;
  category: TicketCategory;
  userName: string;
  createdAt: string; // ISO 8601 date string
}

/**
 * Request body for creating a new ticket (POST /Ticket)
 */
export interface CreateTicketRequest {
  title: string;
  description: string;
  priority: TicketPriority;
  category: TicketCategory;
}

/**
 * Request body for updating a ticket (PUT /Ticket)
 */
export interface UpdateTicketRequest {
  ticketId: number;
  title: string;
  description: string;
  priority: TicketPriority;
  category: TicketCategory;
}

/**
 * Request body for updating ticket status (PATCH /Ticket/update-status)
 */
export interface UpdateTicketStatusRequest {
  ticketId: number;
  status: TicketStatus;
}

/**
 * Ticket message entity
 */
export interface TicketMessage {
  ticketMessageId: number;
  message: string;
  seen: boolean;
  ticketId: number;
  createdAt: string; // ISO 8601 date string
  createdBy: number;
}

/**
 * Query parameters for listing ticket messages
 */
export interface TicketMessagesQueryParams {
  TicketId: number;
  PageNumber?: number;
  PageSize?: number;
}

/**
 * Request body for creating a new ticket message (POST /TicketMessage)
 */
export interface CreateTicketMessageRequest {
  message: string;
  ticketId: number;
}

/**
 * Request body for updating a ticket message (PUT /TicketMessage)
 */
export interface UpdateTicketMessageRequest {
  ticketMessageId: number;
  message: string;
  ticketId: number;
}

/**
 * Backend API response wrapper for create/update operations
 */
export interface TicketOperationResponse {
  id: number;
  data: unknown | null;
  isSuccess: boolean;
  message: string;
}

/**
 * Helper function to get display name for TicketPriority
 */
export function getTicketPriorityLabel(priority: TicketPriority): string {
  const labels: Record<TicketPriority, string> = {
    [TicketPriority.Low]: "Low",
    [TicketPriority.Medium]: "Medium",
    [TicketPriority.High]: "High",
  };
  return labels[priority];
}

/**
 * Helper function to get display name for TicketStatus
 */
export function getTicketStatusLabel(status: TicketStatus): string {
  const labels: Record<TicketStatus, string> = {
    [TicketStatus.Open]: "Open",
    [TicketStatus.InProgress]: "In Progress",
    [TicketStatus.Resolved]: "Resolved",
    [TicketStatus.Closed]: "Closed",
    [TicketStatus.Reopened]: "Reopened",
  };
  return labels[status];
}

/**
 * Helper function to get display name for TicketCategory
 */
export function getTicketCategoryLabel(category: TicketCategory): string {
  const labels: Record<TicketCategory, string> = {
    [TicketCategory.Bug]: "Bug",
    [TicketCategory.FeatureRequest]: "Feature Request",
    [TicketCategory.ProjectProcessingIssue]: "Project Processing Issue",
    [TicketCategory.BillingIssue]: "Billing Issue",
    [TicketCategory.GeneralInquiry]: "General Inquiry",
  };
  return labels[category];
}

/**
 * Minimal user shape for the admin ticket filter user selector.
 * Matches the fields returned by /AdminUser for dropdown display.
 */
export interface UserFilter {
  userId: number;
  name: string;
  email: string;
}
