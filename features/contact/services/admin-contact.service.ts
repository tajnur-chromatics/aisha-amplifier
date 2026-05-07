import { api } from "@/services/api";
import {
  ContactMessage,
  ContactsParams,
  DeleteContactResponse,
  ReplyContactRequest,
  SendInviteRequest,
  SendInviteResponse,
} from "../types/admin-contact.types";

export const getContacts = async (params: ContactsParams) => {
  const queryParams = new URLSearchParams();

  if (params.Email) queryParams.append("Email", params.Email);
  if (params.HasReply !== undefined) queryParams.append("HasReply", params.HasReply.toString());
  if (params.From) queryParams.append("From", params.From);
  if (params.To) queryParams.append("To", params.To);
  queryParams.append("PageNumber", params.PageNumber.toString());
  queryParams.append("PageSize", params.PageSize.toString());

  const response = await api.get<ContactMessage[]>(`/ContactMessage?${queryParams.toString()}`);

  return response;
};

export const getContactById = async (id: number): Promise<ContactMessage> => {
  const response = await api.get<ContactMessage>(`/ContactMessage/${id}`);
  return response.data;
};

export const deleteContact = async (id: number): Promise<DeleteContactResponse> => {
  const response = await api.delete<DeleteContactResponse>(`/ContactMessage/${id}`);
  return response.data;
};

export const sendInvite = async (data: SendInviteRequest): Promise<SendInviteResponse> => {
  const response = await api.post<SendInviteResponse>("/sendinvite", data);
  return response.data;
};

export const replyContact = async (data: ReplyContactRequest): Promise<void> => {
  await api.put(`/ContactMessage`, data);
};
