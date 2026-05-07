export interface ForgotPasswordRequest {
  email: string;
}

export interface ForgotPasswordResponse {
  message?: string;
  // Handle plain text response
  data?: string;
}

export interface ForgotPasswordErrorResponse {
  message: string;
  errors?: {
    email?: string[];
  };
}
