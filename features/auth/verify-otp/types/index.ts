export interface VerifyOtpRequest {
  username: string;  // Same value as email
  email: string;
  otp: string | number;  // Accept both types (5-digit)
}

export interface VerifyOtpResponse {
  username: string;
  name: string;
  token: string;
  expiresIn: string;
  role: string;
}

export interface VerifyOtpErrorResponse {
  message: string;
  errors?: {
    otp?: string[];
    email?: string[];
    general?: string[];
  };
}

export interface ResendOtpRequest {
  email: string;
}

export interface ResendOtpResponse {
  message: string;
}

export interface ResendOtpErrorResponse {
  message: string;
  errors?: {
    email?: string[];
    general?: string[];
  };
}
