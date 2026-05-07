import React, { type ReactElement } from "react";
import { render, type RenderOptions } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { AuthUser } from "@/types/auth";
import type { Brand } from "@/features/brand/types";
import { createAuthUser } from "@/testing/factories";

/**
 * Creates a fresh QueryClient configured for testing:
 * - No retries (fail fast)
 * - No garbage collection (prevent act() warnings)
 * - No refetching on window focus
 */
function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: Infinity,
        refetchOnWindowFocus: false,
      },
      mutations: {
        retry: false,
      },
    },
  });
}

/**
 * Mock Auth context value.
 * We mock the context directly instead of wrapping AuthProvider,
 * because AuthProvider has side effects (token checks, API calls)
 * that make tests fragile and slow.
 */
interface MockAuthOptions {
  user?: AuthUser | null;
  isAuthenticated?: boolean;
  isLoading?: boolean;
  isServerError?: boolean;
}

/**
 * Mock Brand context value.
 * Same reasoning - BrandProvider depends on URL params and navigation.
 */
interface MockBrandOptions {
  selectedBrand?: Brand | null;
  brandIdFromUrl?: number | null;
  isLoading?: boolean;
  isBrandReady?: boolean;
}

export interface RenderWithProvidersOptions extends Omit<RenderOptions, "wrapper"> {
  auth?: MockAuthOptions;
  brand?: MockBrandOptions;
  queryClient?: QueryClient;
}

/**
 * Custom render that wraps components in the providers they need.
 *
 * Usage:
 *
 *   // Defaults: authenticated user, no brand selected
 *   renderWithProviders(<MyComponent />);
 *
 *   // Custom auth state
 *   renderWithProviders(<MyComponent />, {
 *     auth: { user: createAdminUser(), isAuthenticated: true },
 *   });
 *
 *   // Unauthenticated
 *   renderWithProviders(<MyComponent />, {
 *     auth: { user: null, isAuthenticated: false },
 *   });
 *
 *   // With brand context
 *   renderWithProviders(<MyComponent />, {
 *     brand: { selectedBrand: createBrand(), isBrandReady: true },
 *   });
 */
export function renderWithProviders(
  ui: ReactElement,
  options: RenderWithProvidersOptions = {}
) {
  const {
    auth = {},
    brand = {},
    queryClient = createTestQueryClient(),
    ...renderOptions
  } = options;

  // Build auth context mock value
  const authValue = {
    isAuthenticated: auth.isAuthenticated ?? true,
    user: auth.user !== undefined ? auth.user : createAuthUser(),
    isLoading: auth.isLoading ?? false,
    isServerError: auth.isServerError ?? false,
    setUser: vi.fn(),
    canAccess: vi.fn().mockReturnValue(true),
    logout: vi.fn(),
  };

  // Build brand context mock value
  const brandValue = {
    selectedBrand: brand.selectedBrand ?? null,
    brandIdFromUrl: brand.brandIdFromUrl ?? null,
    isLoading: brand.isLoading ?? false,
    isBrandReady: brand.isBrandReady ?? false,
  };

  function Wrapper({ children }: { children: React.ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>
        <MockAuthContext.Provider value={authValue}>
          <MockBrandContext.Provider value={brandValue}>
            {children}
          </MockBrandContext.Provider>
        </MockAuthContext.Provider>
      </QueryClientProvider>
    );
  }

  const result = render(ui, { wrapper: Wrapper, ...renderOptions });

  return {
    ...result,
    // Expose context mocks for assertions
    authValue,
    brandValue,
    queryClient,
    // Re-render with the same providers
    rerender: (newUi: ReactElement) =>
      result.rerender(
        <Wrapper>{newUi}</Wrapper>
      ),
  };
}

// Re-export everything from testing-library so tests only import from one place
export { screen, waitFor, within, act } from "@testing-library/react";

/**
 * We create lightweight mock contexts that mirror the real context interfaces.
 * This avoids importing the real providers which have heavy side effects.
 *
 * Tests that need the REAL provider behavior (integration tests)
 * should use the actual providers with MSW handling API calls.
 */
const MockAuthContext = React.createContext<Record<string, unknown> | undefined>(undefined);
const MockBrandContext = React.createContext<Record<string, unknown> | undefined>(undefined);

/**
 * Module-level mocks for useAuth and useBrandContext.
 *
 * IMPORTANT: For this to work, tests that use renderWithProviders
 * need to mock the context hooks. Add this to your test file:
 *
 *   vi.mock("@/context/auth/auth-context", () => ({
 *     useAuth: () => useContext(MockAuthContext),
 *   }));
 *
 * OR use the setupContextMocks() helper below.
 */

/**
 * Helper to setup vi.mock calls for auth and brand contexts.
 * Call this at the top of test files that render components using useAuth/useBrandContext.
 *
 * Note: vi.mock is hoisted, so this MUST be called at the module level,
 * not inside beforeEach or test blocks.
 *
 * Example:
 *   import { setupContextMocks } from "@/testing/utils/render";
 *   setupContextMocks();
 */
export function setupAuthMock() {
  vi.mock("@/context/auth/auth-context", () => ({
    useAuth: () => {
      const ctx = React.useContext(MockAuthContext);
      if (!ctx) throw new Error("useAuth must be used within renderWithProviders");
      return ctx;
    },
    AuthProvider: ({ children }: { children: React.ReactNode }) => children,
  }));
}

export function setupBrandMock() {
  vi.mock("@/context/brand-context", () => ({
    useBrandContext: () => {
      const ctx = React.useContext(MockBrandContext);
      if (!ctx) throw new Error("useBrandContext must be used within renderWithProviders");
      return ctx;
    },
    BrandProvider: ({ children }: { children: React.ReactNode }) => children,
  }));
}

export { createTestQueryClient };
