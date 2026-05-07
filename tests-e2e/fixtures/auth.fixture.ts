import { Page } from "@playwright/test";
import type { AuthUser } from "@/types/auth";
import type { LoginResponse } from "@/features/auth/login/types";
import { createAuthUser } from "@/testing/factories";
import { mockCurrentUser, mockLoginSuccess } from "./api-mocks";
import { ONBOARDING_COMPLETED_STEP } from "@/features/onboarding/config/onboarding-config";

/**
 * Default login response for tests.
 * Shape matches real /account/login response.
 */
export function createLoginResponse(
  overrides: Partial<LoginResponse> = {}
): LoginResponse {
  return {
    username: "testuser@example.com",
    name: "Test User",
    token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbWFpbCI6InRlc3R1c2VyQGV4YW1wbGUuY29tIiwibmFtZWlkIjoiMSIsIm5hbWUiOiJ0ZXN0dXNlckBleGFtcGxlLmNvbSIsInVuaXF1ZV9uYW1lIjoidGVzdHVzZXJAZXhhbXBsZS5jb20iLCJ3ZWJzaXRlIjoiYmVudG8uY2hyb21hdGljcy5haSIsInRlbmFudElkIjoiMSIsInJvbGUiOiJVc2VyIiwibmJmIjo5OTk5OTk5OTk5LCJleHAiOjk5OTk5OTk5OTksImlhdCI6OTk5OTk5OTk5OSwiaXNzIjoiaHR0cHM6Ly9iZW50by1hcGkuY2hyb21hdGljcy5haSIsImF1ZCI6Imh0dHBzOi8vYmVudG8uY2hyb21hdGljcy5haSJ9.fake-test-signature",
    expiresIn: "2099-12-31T23:59:59.0000000Z",
    role: "User",
    userType: "Bento",
    manageOrganization: false,
    onboardingStep: ONBOARDING_COMPLETED_STEP,
    ...overrides,
  };
}

/**
 * Sets up an authenticated state by:
 * 1. Mocking the currentuser endpoint
 * 2. Setting a fake JWT token in localStorage
 *
 * Call this BEFORE page.goto() for the token to be available on page load.
 */
export async function setupAuthenticatedState(
  page: Page,
  userOverrides: Partial<AuthUser> = {}
) {
  const user = createAuthUser(userOverrides);
  const loginResponse = createLoginResponse({
    username: user.email,
    name: user.name,
    role: user.role,
    userType: user.userType ?? "Bento",
    manageOrganization: user.manageOrganization,
    onboardingStep: user.onboardingStep,
  });

  // Mock the currentuser endpoint
  await mockCurrentUser(page, user);

  // Set the auth token in localStorage before navigating
  await page.addInitScript((token: string) => {
    localStorage.setItem("BENTO_AUTH_TOKEN", `Bearer ${token}`);
  }, loginResponse.token);

  return { user, loginResponse };
}

/**
 * Sets up mocks for a complete login flow:
 * 1. Login endpoint returns success
 * 2. Current user endpoint returns user data
 */
export async function setupLoginMocks(
  page: Page,
  userOverrides: Partial<AuthUser> = {}
) {
  const user = createAuthUser(userOverrides);
  const loginResponse = createLoginResponse({
    username: user.email,
    name: user.name,
    role: user.role,
    userType: user.userType ?? "Bento",
    manageOrganization: user.manageOrganization,
    onboardingStep: user.onboardingStep,
  });

  await mockLoginSuccess(page, loginResponse);
  await mockCurrentUser(page, user);

  return { user, loginResponse };
}
