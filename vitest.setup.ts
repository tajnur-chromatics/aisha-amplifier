import "@testing-library/jest-dom";
import { server } from "@/testing/msw/server";

// Mock next/navigation - most components use this
vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    back: vi.fn(),
    forward: vi.fn(),
    refresh: vi.fn(),
    prefetch: vi.fn(),
  }),
  usePathname: () => "/",
  useParams: () => ({}),
  useSearchParams: () => new URLSearchParams(),
}));

// Mock sonner toast - prevents actual toast rendering in tests
vi.mock("sonner", () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
    warning: vi.fn(),
    loading: vi.fn(),
    dismiss: vi.fn(),
    promise: vi.fn(),
  },
}));

// --- MSW Lifecycle ---
// Start server before all tests in the suite
beforeAll(() => {
  server.listen({
    onUnhandledRequest: "warn",
  });
});

// Reset handlers between tests so per-test overrides don't leak
afterEach(() => {
  server.resetHandlers();
});

// Clean shutdown after all tests
afterAll(() => {
  server.close();
});
