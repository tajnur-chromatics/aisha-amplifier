import { test as base, type Page } from "@playwright/test";
import type { AuthUser } from "@/types/auth";
import type { LoginResponse } from "@/features/auth/login/types";
import { setupAuthenticatedState } from "./auth.fixture";

interface AuthenticatedPage {
  page: Page;
  user: AuthUser;
  loginResponse: LoginResponse;
}

/**
 * Extended Playwright test with custom fixtures.
 *
 * Usage:
 *   import { test, expect } from "../fixtures";
 *
 *   test("my test", async ({ authenticatedPage }) => {
 *     await authenticatedPage.page.goto("/dashboard");
 *   });
 */
export const test = base.extend<{
  authenticatedPage: AuthenticatedPage;
}>({
   
  authenticatedPage: async ({ page }, use) => {
    const { user, loginResponse } = await setupAuthenticatedState(page);
    await use({ page, user, loginResponse });
  },
});

export { expect } from "@playwright/test";

// Re-export mock helpers for convenience
export {
  mockLoginSuccess,
  mockLoginError,
  mockLoginTwoFactor,
  mockCurrentUser,
  mockCurrentUserError,
  mockBrandList,
  mockBrandConnectedPages,
  mockApi,
} from "./api-mocks";
export {
  setupAuthenticatedState,
  setupLoginMocks,
  createLoginResponse,
} from "./auth.fixture";
