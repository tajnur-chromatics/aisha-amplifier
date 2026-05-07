export interface ContactFormRequest {
  name: string;
  phone?: string;
  email: string;
  message: string;
  tenantName: string;
  tenantWebsite: string;
  senderId: number;
}

export interface ContactFormResponse {
  id: number;
  data: null;
  isSuccess: boolean;
  message: string;
}

export interface ContactFormData {
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
}
