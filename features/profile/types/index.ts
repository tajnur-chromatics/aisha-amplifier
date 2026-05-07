export interface UserProfile {
  username: string;
  name: string;
  dob: string;
  gender: string;
  country: string;
  userUniqueId: string;
  email: string;
  phoneNumber?: string;
  role: string;
  lastActive: string;
  isTwoFactorEnabled: boolean;
  profilePictureUrl: string | null;
}

export interface UserProfileResponse {
  username: string;
  name: string;
  dob: string;
  gender: string;
  country: string;
  userUniqueId: string;
  email: string;
  phoneNumber: string;
  role: string;
  lastActive: string;
  isTwoFactorEnabled: boolean;
  profilePictureUrl: string | null;
}

export interface PasswordChangeRequest {
  currentPassword: string;
  newPassword: string;
}

export interface PasswordChangeResponse {
  message?: string;
}

export interface TwoFactorToggleResponse {
  id: number;
  data: null;
  isSuccess: boolean;
  message: string;
}

export interface ProfileErrorResponse {
  message?: string;
  errors?: {
    [key: string]: string[];
  };
}

export interface UpdateProfileDto {
  name: string;
  email: string;
  phoneNumber?: string;
  dateOfBirth: string; // ISO string for API
  gender: "Male" | "Female" | "Other";
  country: string;
  profilePictureUrl: string | null;
}

export interface UpdateProfileRequest extends UpdateProfileDto {}

export interface UpdateProfileResponse {
  // 204 No Content - no response body
}