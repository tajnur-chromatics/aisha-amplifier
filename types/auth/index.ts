import { Role } from "@/constants/auth";
export type UserRole = Role;
export type UserType = "Bento" | "Influencer" | null;

export interface AuthUser {
  id?: string;
  username: string;
  name: string;
  email: string;
  dob?: string;
  gender?: string;
  country?: string;
  userUniqueId?: string;
  phoneNumber?: string;
  role: UserRole;
  userType?: UserType;
  lastActive?: string;
  isTwoFactorEnabled?: boolean;
  profilePictureUrl?: string | null;
  manageOrganization: boolean;
  onboardingStep?: number;
  brandId?: number | null;
}

export interface AuthState {
  isAuthenticated: boolean;
  user: AuthUser | null;
  isLoading: boolean;
  isServerError?: boolean;
}
