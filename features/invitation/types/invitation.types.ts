export interface UserInvitation {
  userInvitationId: number;
  email: string;
  fullName: string;
  roleName: string;
  token: string;
  invitationLink: string;
  expiresDt: string;
  status: string;
  acceptedDt: string | null;
  cancelledDt: string | null;
  createdAt: string | null;
}

export interface InvitationsParams {
  Email?: string;
  Status?: string;
  From?: string;
  To?: string;
  PageNumber?: number;
  PageSize?: number;
}

export interface PaginationMetadata {
  currentPage: number;
  totalPages: number;
  pageSize: number;
  totalCount: number;
  hasPrevious: boolean;
  hasNext: boolean;
}

export interface CancelInvitationResponse {
  id: number;
  data: null;
  isSuccess: boolean;
  message: string;
}

// Invitation validation types
export type InvitationValidationResponse = UserInvitation;

// Accept invitation types
export interface AcceptInvitationRequest {
  token: string;
  firstName: string;
  lastName: string;
  phone?: string;
  dob: string; // ISO date string
  gender: string;
  country: string;
  password: string;
}

export interface AcceptInvitationResponse {
  id: number;
  data: null;
  isSuccess: boolean;
  message: string;
}

export interface ResendInvitationResponse {
  id: number;
  data: null;
  isSuccess: boolean;
  message: string;
}

export interface DeleteInvitationResponse {
  id: number;
  data: null;
  isSuccess: boolean;
  message: string;
}

export interface AcceptInvitationErrorResponse {
  message: string;
  errors?: {
    token?: string[];
  };
  isSuccess?: boolean;
}
