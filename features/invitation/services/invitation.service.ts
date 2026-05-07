import { api } from "@/services/api";
import {
  AcceptInvitationRequest,
  AcceptInvitationResponse,
  CancelInvitationResponse,
  DeleteInvitationResponse,
  InvitationsParams,
  InvitationValidationResponse,
  ResendInvitationResponse,
  UserInvitation,
} from "../types/invitation.types";

export const getInvitations = async (params: InvitationsParams) => {
  const queryParams = new URLSearchParams();

  // Only append Status if it's not "All"
  if (params.Status && params.Status !== "All") {
    queryParams.append("Status", params.Status);
  }

  if (params.Email) queryParams.append("Email", params.Email);
  if (params.From) queryParams.append("From", params.From);
  if (params.To) queryParams.append("To", params.To);
  queryParams.append("PageNumber", params.PageNumber?.toString() || "1");
  queryParams.append("PageSize", params.PageSize?.toString() || "10");

  const response = await api.get<UserInvitation[]>(`/SendInvite/pending?${queryParams.toString()}`);

  return response;
};

export const cancelInvitation = async (id: number): Promise<CancelInvitationResponse> => {
  const response = await api.post<CancelInvitationResponse>(`/SendInvite/cancel/${id}`);
  return response.data;
};

export const validateInvitation = async (token: string): Promise<InvitationValidationResponse> => {
  const response = await api.get<InvitationValidationResponse>(`/SendInvite/validate?token=${token}`);
  return response.data;
};

export const resendInvitation = async (userInvitationId: number): Promise<ResendInvitationResponse> => {
  const response = await api.put<ResendInvitationResponse>(`/SendInvite/resend?userInvitationId=${userInvitationId}`);
  return response.data;
};

export const acceptInvitation = async (data: AcceptInvitationRequest): Promise<AcceptInvitationResponse> => {
  const response = await api.post<AcceptInvitationResponse>(`/SendInvite/accept`, data);
  return response.data;
};

export const deleteInvitation = async (id: number): Promise<DeleteInvitationResponse> => {
  const response = await api.delete<DeleteInvitationResponse>(`/SendInvite/${id}`);
  return response.data;
};
