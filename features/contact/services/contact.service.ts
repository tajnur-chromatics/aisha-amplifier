 import { api } from "@/services/api";
import {
  ContactFormRequest,
  ContactFormResponse,
  ContactFormData,
} from "../types/contact.types";

export const submitContactMessage = async (
  formData: ContactFormData
): Promise<ContactFormResponse> => {
  const tenantName =
    process.env.NEXT_PUBLIC_TENANT_NAME || "";
  const tenantWebsite =
    process.env.NEXT_PUBLIC_TENANT_WEBSITE || "";
  const senderId = Number(process.env.NEXT_PUBLIC_SENDER_ID || 0);

  const requestData: ContactFormRequest = {
    name: formData.name,
    email: formData.email,
    phone: formData.phone,
    message: formData.message,
    tenantName,
    tenantWebsite,
    senderId,
  };

  const response = await api.post<ContactFormResponse>(
    "/ContactMessage",
    requestData
  );
  return response.data;
};
