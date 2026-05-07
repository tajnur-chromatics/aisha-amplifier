// Types for Comment Audit API

export interface CommentAudit {
  bentoCommentAuditId: number;
  previousData: string | null;
  newData: string | null;
  source: string;
  reason: string | null;
  userId: number;
  bentoCommentId: number;
  createdAt: string;
}

export interface CommentAuditListParams {
  bentoCommentId: number;
  pageNumber: number;
  pageSize: number;
}

export interface CommentAuditPaginationMetadata {
  currentPage: number;
  itemsPerPage: number;
  totalItems: number;
  totalPages: number;
}

// Parsed data structures for display
export interface ParsedAuditData {
  [key: string]: unknown;
}

// Helper type for timeline display
export interface CommentAuditTimelineItem {
  id: number;
  source: string;
  reason: string | null;
  previousData: ParsedAuditData | null;
  newData: ParsedAuditData | null;
  createdAt: string;
}
