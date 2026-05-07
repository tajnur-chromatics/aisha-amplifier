export interface LoginRequest {
  username: string;
  password: string;
}

export type UserType = "Bento" | "Influencer" | null;

export interface LoginResponse {
  username: string;
  name: string;
  token: string;
  expiresIn: string;
  role: string;
  userType: UserType;
  manageOrganization: boolean;
  onboardingStep: number;
}

export interface LoginTwoFactorResponse {
  message: string;
  requiresTwoFactor: boolean;
  isSuccess: boolean;
}

export type LoginApiResponse = LoginResponse | LoginTwoFactorResponse;

export interface LoginErrorResponse {
  message: string;
  errors?: {
    username?: string[];
    password?: string[];
    email?: string[]; // Keep for backwards compatibility with form errors
  };
  requiresTwoFactor?: boolean; // For 400 responses with active OTP
  isSuccess?: boolean;
}
