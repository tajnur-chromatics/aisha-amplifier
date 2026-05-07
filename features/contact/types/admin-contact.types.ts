export interface ContactMessage {
  id: number;
  name: string;
  phone: string;
  email: string;
  message: string;
  reply: string | null;
  tenantName: string;
  tenantWebsite: string;
  senderId: number;
  responderId: number | null;
  createdAt: string;
}

export interface ContactsParams {
  Email?: string; // Filter by email
  HasReply?: boolean; // Filter by reply status
  From?: string; // Format: YYYY-MM-DD
  To?: string; // Format: YYYY-MM-DD
  PageNumber: number;
  PageSize: number;
}

export interface PaginationMetadata {
  currentPage: number;
  totalPages: number;
  pageSize: number;
  totalCount: number;
  hasPrevious: boolean;
  hasNext: boolean;
}

export const USER_TYPE = {
  Influencer: "Influencer",
  Bento: "Bento",
} as const;

export type UserType = (typeof USER_TYPE)[keyof typeof USER_TYPE];

export interface SendInviteRequest {
  email: string;
  fullName: string;
  role: string;
  userType: UserType;
}

export interface SendInviteResponse {
  id: number;
  data: null;
  isSuccess: boolean;
  message: string;
}

export interface DeleteContactResponse {
  id: number;
  data: null;
  isSuccess: boolean;
  message: string;
}

export interface ReplyContactRequest {
  id: number;
  reply: string;
  responderId: number; // Always 0 for now
}
