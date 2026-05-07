export interface ResetPasswordRequest {
  uniqueCode: string;
  newPassword: string;
}

export interface ResetPasswordResponse {
  message?: string;
  // Handle plain text response
  data?: string;
}

export interface ResetPasswordErrorResponse {
  message: string;
  errors?: {
    uniqueCode?: string[];
    newPassword?: string[];
  };
}
