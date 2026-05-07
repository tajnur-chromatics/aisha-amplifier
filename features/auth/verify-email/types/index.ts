export interface VerifyEmailRequest {
  uniqueCode: string;
}

export interface VerifyEmailResponse {
  id: number;
  data: null;
  isSuccess: boolean;
  message: string;
}

export interface VerifyEmailErrorResponse {
  message: string;
  errors?: {
    uniqueCode?: string[];
    general?: string[]; // For errors not specific to a field
  };
}
