import { ROLES, type Role } from "@/constants/auth";
import { ONBOARDING_COMPLETED_STEP } from "@/features/onboarding/config/onboarding-config";
import type { AuthUser, AuthState } from "@/types/auth";

let counter = 0;

/**
 * Creates a realistic AuthUser with sensible defaults.
 * Override any field by passing partial data.
 *
 * Usage:
 *   createAuthUser() - default user
 *   createAuthUser({ role: ROLES.Admin }) - admin user
 *   createAuthUser({ onboardingStep: 1 }) - mid-onboarding user
 */
export function createAuthUser(overrides: Partial<AuthUser> = {}): AuthUser {
  counter++;
  return {
    id: `user-${counter}`,
    username: `testuser${counter}`,
    name: `Test User ${counter}`,
    email: `testuser${counter}@example.com`,
    role: ROLES.User as Role,
    manageOrganization: false,
    onboardingStep: ONBOARDING_COMPLETED_STEP,
    userType: "Bento",
    userUniqueId: `uid-${counter}`,
    ...overrides,
  };
}

/**
 * Shorthand factories for common user scenarios.
 * These encode real business rules - not random data.
 */
export function createAdminUser(overrides: Partial<AuthUser> = {}): AuthUser {
  return createAuthUser({
    role: ROLES.Admin as Role,
    manageOrganization: true,
    ...overrides,
  });
}

export function createSuperAdminUser(overrides: Partial<AuthUser> = {}): AuthUser {
  return createAuthUser({
    role: ROLES.SuperAdmin as Role,
    manageOrganization: true,
    ...overrides,
  });
}

export function createUnauthenticatedState(): AuthState {
  return {
    isAuthenticated: false,
    user: null,
    isLoading: false,
  };
}

export function createAuthenticatedState(
  userOverrides: Partial<AuthUser> = {}
): AuthState {
  return {
    isAuthenticated: true,
    user: createAuthUser(userOverrides),
    isLoading: false,
  };
}

export function createLoadingAuthState(): AuthState {
  return {
    isAuthenticated: false,
    user: null,
    isLoading: true,
  };
}

export function createServerErrorAuthState(
  userOverrides: Partial<AuthUser> = {}
): AuthState {
  return {
    isAuthenticated: true,
    user: createAuthUser(userOverrides),
    isLoading: false,
    isServerError: true,
  };
}
