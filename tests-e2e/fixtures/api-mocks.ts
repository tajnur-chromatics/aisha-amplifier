import { Page } from "@playwright/test";
import type { AuthUser } from "@/types/auth";
import type { Brand, ConnectedPage, PaginationHeader } from "@/features/brand/types";
import type { LoginResponse } from "@/features/auth/login/types";

const API_BASE = "**/api";

/**
 * Helper to create a JSON route handler for Playwright.
 * Intercepts requests matching the URL pattern and returns typed JSON.
 */
async function mockRoute(
  page: Page,
  urlPattern: string,
  responseBody: unknown,
  options: { status?: number; headers?: Record<string, string> } = {}
) {
  await page.route(`${API_BASE}${urlPattern}`, (route) => {
    route.fulfill({
      status: options.status ?? 200,
      contentType: "application/json",
      headers: options.headers,
      body: JSON.stringify(responseBody),
    });
  });
}

// -- Auth Mocks --

export async function mockLoginSuccess(page: Page, response: LoginResponse) {
  await mockRoute(page, "/account/login", response);
}

export async function mockLoginError(
  page: Page,
  error: { message: string; errors?: Record<string, string[]> },
  status = 401
) {
  await mockRoute(page, "/account/login", error, { status });
}

export async function mockLoginTwoFactor(
  page: Page,
  response: { message: string; requiresTwoFactor: boolean; isSuccess: boolean }
) {
  await mockRoute(page, "/account/login", response);
}

export async function mockCurrentUser(page: Page, user: AuthUser) {
  await mockRoute(page, "/account/currentuser", user);
}

export async function mockCurrentUserError(page: Page, status = 401) {
  await mockRoute(page, "/account/currentuser", { message: "Unauthorized" }, { status });
}

// -- Brand Mocks --

export async function mockBrandList(
  page: Page,
  brands: Brand[],
  pagination?: PaginationHeader
) {
  const paginationHeader = pagination ?? {
    currentPage: 1,
    itemsPerPage: 10,
    totalItems: brands.length,
    totalPages: 1,
  };

  await page.route(`${API_BASE}/Brand`, (route) => {
    if (route.request().method() === "GET") {
      route.fulfill({
        status: 200,
        contentType: "application/json",
        headers: { pagination: JSON.stringify(paginationHeader) },
        body: JSON.stringify(brands),
      });
    } else {
      route.continue();
    }
  });
}

export async function mockBrandConnectedPages(
  page: Page,
  brandId: number,
  pages: ConnectedPage[]
) {
  await mockRoute(page, `/Brand/${brandId}/connected-pages`, pages);
}

// -- Generic Helpers --

/**
 * Mock any API endpoint with a typed response.
 * Use this for one-off mocks not covered by the helpers above.
 */
export async function mockApi(
  page: Page,
  path: string,
  responseBody: unknown,
  options: { status?: number; headers?: Record<string, string>; method?: string } = {}
) {
  await page.route(`${API_BASE}${path}`, (route) => {
    if (options.method && route.request().method() !== options.method) {
      route.continue();
      return;
    }
    route.fulfill({
      status: options.status ?? 200,
      contentType: "application/json",
      headers: options.headers,
      body: JSON.stringify(responseBody),
    });
  });
}
