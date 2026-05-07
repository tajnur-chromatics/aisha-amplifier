/**
 * Auth Context Tests
 *
 * Why this matters:
 * - initializeAuth runs on every mount and on every token/user change.
 *   It decides if you're logged in or not. If the logic is wrong, users
 *   see a logged-in state with null user (crash when accessing user.name)
 *   or get logged out on every page navigation.
 * - The error fallback path (API failed but token exists) decodes the user
 *   from JWT. If ManageAuthToken.getUser() returns null but isAuthenticated
 *   is set to true, the app shows a logged-in shell with no user data.
 * - setUser(null) triggers logout: removes token, clears state. If it
 *   forgets to clear React Query cache, stale data from the previous
 *   user leaks into the next session.
 * - logout() must clear token, query cache, state, AND sessionStorage.
 *   Missing any one creates a partial logout where the next page load
 *   re-authenticates from stale token or sessionStorage.
 * - canAccess delegates to evaluatePolicy. If evaluatePolicy gets null
 *   user and doesn't handle it, every permission check crashes.
 */
import { act, renderHook } from "@testing-library/react";
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// Mock dependencies
const mockClear = vi.fn();
const mockQueryClient = { clear: mockClear };

vi.mock("@tanstack/react-query", () => ({
  useQueryClient: () => mockQueryClient,
  QueryClientProvider: ({ children }: { children: React.ReactNode }) => children,
}));

vi.mock("@/hooks/use-current-user", () => ({
  useCurrentUser: vi.fn(),
}));

vi.mock("@/utils/auth/manage-auth-token", () => ({
  AUTH_TOKEN_KEY: "BENTO_AUTH_TOKEN",
  ManageAuthToken: {
    isTokenValid: vi.fn(),
    getRawToken: vi.fn(),
    getUser: vi.fn(),
    removeToken: vi.fn(),
  },
}));

vi.mock("@/utils/auth/policy", () => ({
  evaluatePolicy: vi.fn(),
}));

import { useCurrentUser } from "@/hooks/use-current-user";
import type { AuthUser } from "@/types/auth";
import { ManageAuthToken } from "@/utils/auth/manage-auth-token";
import { evaluatePolicy } from "@/utils/auth/policy";
import { AuthProvider, useAuth } from "../auth/auth-context";

function createAuthUser(overrides: Partial<AuthUser> = {}): AuthUser {
  return {
    id: "user-1",
    email: "test@example.com",
    firstName: "Test",
    lastName: "User",
    role: "User",
    ...overrides,
  } as AuthUser;
}

function wrapper({ children }: { children: React.ReactNode }) {
  return <AuthProvider>{children}</AuthProvider>;
}

describe("AuthContext", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Default: no token, no user, loading done
    vi.mocked(useCurrentUser).mockReturnValue({
      data: undefined,
      isLoading: false,
      error: null,
    } as ReturnType<typeof useCurrentUser>);
    vi.mocked(ManageAuthToken.isTokenValid).mockReturnValue(false);
    vi.mocked(ManageAuthToken.getRawToken).mockReturnValue(null);
  });

  describe("useAuth outside provider", () => {
    it("throws when used outside AuthProvider", () => {
      const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

      expect(() => {
        renderHook(() => useAuth());
      }).toThrow("useAuth must be used within an AuthProvider");

      consoleSpy.mockRestore();
    });
  });

  describe("initializeAuth - token invalid", () => {
    it("sets unauthenticated state when token is invalid", async () => {
      vi.mocked(ManageAuthToken.isTokenValid).mockReturnValue(false);
      vi.mocked(ManageAuthToken.getRawToken).mockReturnValue(null);

      const { result } = renderHook(() => useAuth(), { wrapper });

      await act(async () => {});

      expect(result.current.isAuthenticated).toBe(false);
      expect(result.current.user).toBeNull();
      expect(result.current.isLoading).toBe(false);
    });

    it("performs full cleanup when an expired token exists", async () => {
      const mockSessionClear = vi.fn();
      Object.defineProperty(window, "sessionStorage", {
        value: { ...sessionStorage, clear: mockSessionClear },
        writable: true,
        configurable: true,
      });

      vi.mocked(ManageAuthToken.isTokenValid).mockReturnValue(false);
      vi.mocked(ManageAuthToken.getRawToken).mockReturnValue("expired.jwt.token");

      const { result } = renderHook(() => useAuth(), { wrapper });

      await act(async () => {});

      expect(ManageAuthToken.removeToken).toHaveBeenCalled();
      expect(mockClear).toHaveBeenCalled();
      expect(mockSessionClear).toHaveBeenCalled();
      expect(result.current.isAuthenticated).toBe(false);
      expect(result.current.user).toBeNull();
    });
  });

  describe("initializeAuth - token valid, loading user", () => {
    it("keeps loading state while fetching current user", async () => {
      vi.mocked(ManageAuthToken.isTokenValid).mockReturnValue(true);
      vi.mocked(useCurrentUser).mockReturnValue({
        data: undefined,
        isLoading: true,
        error: null,
      } as ReturnType<typeof useCurrentUser>);

      const { result } = renderHook(() => useAuth(), { wrapper });

      await act(async () => {});

      expect(result.current.isLoading).toBe(true);
    });
  });

  describe("initializeAuth - token valid, user fetched", () => {
    it("sets authenticated state with user from API", async () => {
      const user = createAuthUser({ email: "api@test.com" });
      vi.mocked(ManageAuthToken.isTokenValid).mockReturnValue(true);
      vi.mocked(useCurrentUser).mockReturnValue({
        data: user,
        isLoading: false,
        error: null,
      } as ReturnType<typeof useCurrentUser>);

      const { result } = renderHook(() => useAuth(), { wrapper });

      await act(async () => {});

      expect(result.current.isAuthenticated).toBe(true);
      expect(result.current.user?.email).toBe("api@test.com");
      expect(result.current.isLoading).toBe(false);
    });
  });

  describe("initializeAuth - API error with token fallback", () => {
    it("falls back to JWT-decoded user when API fails with network error", async () => {
      const jwtUser = createAuthUser({ email: "jwt@test.com" });
      vi.mocked(ManageAuthToken.isTokenValid).mockReturnValue(true);
      vi.mocked(ManageAuthToken.getUser).mockReturnValue(jwtUser);

      // Network error - no response property
      const networkError = new Error("Network Error");
      vi.mocked(useCurrentUser).mockReturnValue({
        data: undefined,
        isLoading: false,
        error: networkError,
      } as unknown as ReturnType<typeof useCurrentUser>);

      const { result } = renderHook(() => useAuth(), { wrapper });

      await act(async () => {});

      expect(result.current.isAuthenticated).toBe(true);
      expect(result.current.user?.email).toBe("jwt@test.com");
      expect(result.current.isServerError).toBe(true);
    });

    it("sets isServerError to false when API returns a response (e.g. 401)", async () => {
      vi.mocked(ManageAuthToken.isTokenValid).mockReturnValue(true);
      vi.mocked(ManageAuthToken.getUser).mockReturnValue(createAuthUser());

      // API error WITH response = not a network/server error
      const apiError = Object.assign(new Error("Unauthorized"), {
        response: { status: 401, data: { message: "Unauthorized" } },
      });
      vi.mocked(useCurrentUser).mockReturnValue({
        data: undefined,
        isLoading: false,
        error: apiError,
      } as unknown as ReturnType<typeof useCurrentUser>);

      const { result } = renderHook(() => useAuth(), { wrapper });

      await act(async () => {});

      // isServerError should be false because error HAS a response
      expect(result.current.isServerError).toBe(false);
    });

    /**
     * Critical edge case: API fails AND JWT decode returns null.
     * isAuthenticated becomes false (!!null = false) but we went
     * through the error path, not the "invalid token" path.
     */
    it("sets unauthenticated when API fails and JWT decode returns null", async () => {
      vi.mocked(ManageAuthToken.isTokenValid).mockReturnValue(true);
      vi.mocked(ManageAuthToken.getUser).mockReturnValue(null);

      const networkError = new Error("Server down");
      vi.mocked(useCurrentUser).mockReturnValue({
        data: undefined,
        isLoading: false,
        error: networkError,
      } as unknown as ReturnType<typeof useCurrentUser>);

      const { result } = renderHook(() => useAuth(), { wrapper });

      await act(async () => {});

      expect(result.current.isAuthenticated).toBe(false);
      expect(result.current.user).toBeNull();
    });
  });

  describe("setUser", () => {
    it("clears React Query cache on login (new user)", async () => {
      vi.mocked(ManageAuthToken.isTokenValid).mockReturnValue(false);

      const { result } = renderHook(() => useAuth(), { wrapper });

      await act(async () => {});

      const newUser = createAuthUser({ email: "newuser@test.com" });
      act(() => {
        result.current.setUser(newUser);
      });

      expect(mockClear).toHaveBeenCalledOnce();
      expect(result.current.isAuthenticated).toBe(true);
      expect(result.current.user?.email).toBe("newuser@test.com");
    });

    it("removes token and sets unauthenticated when user is null (logout via setUser)", async () => {
      vi.mocked(ManageAuthToken.isTokenValid).mockReturnValue(false);

      const { result } = renderHook(() => useAuth(), { wrapper });

      await act(async () => {});

      act(() => {
        result.current.setUser(null);
      });

      expect(ManageAuthToken.removeToken).toHaveBeenCalledOnce();
      expect(result.current.isAuthenticated).toBe(false);
      expect(result.current.user).toBeNull();
    });
  });

  describe("logout", () => {
    it("clears token, query cache, state, and sessionStorage", async () => {
      const mockSessionClear = vi.fn();
      Object.defineProperty(window, "sessionStorage", {
        value: { ...sessionStorage, clear: mockSessionClear },
        writable: true,
        configurable: true,
      });

      const user = createAuthUser();
      vi.mocked(ManageAuthToken.isTokenValid).mockReturnValue(true);
      vi.mocked(useCurrentUser).mockReturnValue({
        data: user,
        isLoading: false,
        error: null,
      } as ReturnType<typeof useCurrentUser>);

      const { result } = renderHook(() => useAuth(), { wrapper });

      await act(async () => {});
      expect(result.current.isAuthenticated).toBe(true);

      act(() => {
        result.current.logout();
      });

      expect(ManageAuthToken.removeToken).toHaveBeenCalled();
      expect(mockClear).toHaveBeenCalled();
      expect(mockSessionClear).toHaveBeenCalled();
      expect(result.current.isAuthenticated).toBe(false);
      expect(result.current.user).toBeNull();
    });
  });

  describe("cross-tab logout sync", () => {
    /**
     * Captures the most recently constructed BroadcastChannel instance and the
     * window.location.assign spy. Re-installed per test to avoid leakage.
     */
    let lastChannel: {
      name: string;
      postMessage: ReturnType<typeof vi.fn>;
      close: ReturnType<typeof vi.fn>;
      onmessage: ((event: MessageEvent<{ type: string }>) => void) | null;
    } | null;
    let assignSpy: ReturnType<typeof vi.fn>;
    let originalLocation: Location;
    let originalBroadcastChannel: typeof BroadcastChannel | undefined;

    beforeEach(() => {
      lastChannel = null;
      assignSpy = vi.fn();
      originalLocation = window.location;
      // jsdom Location is non-configurable on window; replace with a stub.
      Object.defineProperty(window, "location", {
        value: { ...originalLocation, assign: assignSpy },
        writable: true,
        configurable: true,
      });

      originalBroadcastChannel = (globalThis as unknown as { BroadcastChannel?: typeof BroadcastChannel })
        .BroadcastChannel;
      const captureChannel = (instance: NonNullable<typeof lastChannel>) => {
        lastChannel = instance;
      };
      class FakeBroadcastChannel {
        name: string;
        postMessage = vi.fn();
        close = vi.fn();
        onmessage: ((event: MessageEvent<{ type: string }>) => void) | null = null;
        constructor(name: string) {
          this.name = name;
          captureChannel(this);
        }
      }
      (globalThis as unknown as { BroadcastChannel: unknown }).BroadcastChannel = FakeBroadcastChannel;

      // Default for cross-tab tests: token exists so handleRemoteLogout's
      // idempotency gate does not skip cleanup. Individual tests override.
      vi.mocked(ManageAuthToken.getRawToken).mockReturnValue("active.jwt.token");
    });

    afterEach(() => {
      Object.defineProperty(window, "location", {
        value: originalLocation,
        writable: true,
        configurable: true,
      });
      if (originalBroadcastChannel === undefined) {
        delete (globalThis as unknown as { BroadcastChannel?: unknown }).BroadcastChannel;
      } else {
        (globalThis as unknown as { BroadcastChannel: typeof BroadcastChannel }).BroadcastChannel =
          originalBroadcastChannel;
      }
    });

    it("opens a BroadcastChannel named 'bento-auth' on mount", async () => {
      renderHook(() => useAuth(), { wrapper });
      await act(async () => {});

      expect(lastChannel?.name).toBe("bento-auth");
    });

    it("posts a logout message before clearing local state", async () => {
      Object.defineProperty(window, "sessionStorage", {
        value: { ...sessionStorage, clear: vi.fn() },
        writable: true,
        configurable: true,
      });
      vi.mocked(ManageAuthToken.isTokenValid).mockReturnValue(true);
      vi.mocked(useCurrentUser).mockReturnValue({
        data: createAuthUser(),
        isLoading: false,
        error: null,
      } as ReturnType<typeof useCurrentUser>);

      const { result } = renderHook(() => useAuth(), { wrapper });
      await act(async () => {});

      act(() => {
        result.current.logout();
      });

      expect(lastChannel?.postMessage).toHaveBeenCalledWith({ type: "logout" });
    });

    it("logs out and redirects to /login when another tab broadcasts logout", async () => {
      const mockSessionClear = vi.fn();
      Object.defineProperty(window, "sessionStorage", {
        value: { ...sessionStorage, clear: mockSessionClear },
        writable: true,
        configurable: true,
      });
      vi.mocked(ManageAuthToken.isTokenValid).mockReturnValue(true);
      vi.mocked(useCurrentUser).mockReturnValue({
        data: createAuthUser(),
        isLoading: false,
        error: null,
      } as ReturnType<typeof useCurrentUser>);

      const { result } = renderHook(() => useAuth(), { wrapper });
      await act(async () => {});
      expect(result.current.isAuthenticated).toBe(true);

      act(() => {
        lastChannel?.onmessage?.(new MessageEvent("message", { data: { type: "logout" } }));
      });

      expect(ManageAuthToken.removeToken).toHaveBeenCalled();
      expect(mockClear).toHaveBeenCalled();
      expect(mockSessionClear).toHaveBeenCalled();
      expect(assignSpy).toHaveBeenCalledWith("/login");
      expect(result.current.isAuthenticated).toBe(false);
    });

    it("does not re-broadcast when reacting to a remote logout (no loop)", async () => {
      Object.defineProperty(window, "sessionStorage", {
        value: { ...sessionStorage, clear: vi.fn() },
        writable: true,
        configurable: true,
      });
      vi.mocked(ManageAuthToken.isTokenValid).mockReturnValue(true);
      vi.mocked(useCurrentUser).mockReturnValue({
        data: createAuthUser(),
        isLoading: false,
        error: null,
      } as ReturnType<typeof useCurrentUser>);

      renderHook(() => useAuth(), { wrapper });
      await act(async () => {});

      act(() => {
        lastChannel?.onmessage?.(new MessageEvent("message", { data: { type: "logout" } }));
      });

      expect(lastChannel?.postMessage).not.toHaveBeenCalled();
    });

    it("ignores BroadcastChannel messages of unknown types", async () => {
      vi.mocked(ManageAuthToken.isTokenValid).mockReturnValue(true);
      vi.mocked(useCurrentUser).mockReturnValue({
        data: createAuthUser(),
        isLoading: false,
        error: null,
      } as ReturnType<typeof useCurrentUser>);

      renderHook(() => useAuth(), { wrapper });
      await act(async () => {});

      vi.mocked(ManageAuthToken.removeToken).mockClear();

      act(() => {
        lastChannel?.onmessage?.(new MessageEvent("message", { data: { type: "ping" } }));
      });

      expect(ManageAuthToken.removeToken).not.toHaveBeenCalled();
      expect(assignSpy).not.toHaveBeenCalled();
    });

    it("logs out when storage event removes the auth token in another tab", async () => {
      Object.defineProperty(window, "sessionStorage", {
        value: { ...sessionStorage, clear: vi.fn() },
        writable: true,
        configurable: true,
      });
      vi.mocked(ManageAuthToken.isTokenValid).mockReturnValue(true);
      vi.mocked(useCurrentUser).mockReturnValue({
        data: createAuthUser(),
        isLoading: false,
        error: null,
      } as ReturnType<typeof useCurrentUser>);

      renderHook(() => useAuth(), { wrapper });
      await act(async () => {});

      act(() => {
        window.dispatchEvent(
          new StorageEvent("storage", {
            key: "BENTO_AUTH_TOKEN",
            newValue: null,
            oldValue: "some.jwt.token",
          }),
        );
      });

      expect(ManageAuthToken.removeToken).toHaveBeenCalled();
      expect(assignSpy).toHaveBeenCalledWith("/login");
    });

    it("ignores storage events for unrelated keys", async () => {
      vi.mocked(ManageAuthToken.isTokenValid).mockReturnValue(true);
      vi.mocked(useCurrentUser).mockReturnValue({
        data: createAuthUser(),
        isLoading: false,
        error: null,
      } as ReturnType<typeof useCurrentUser>);

      renderHook(() => useAuth(), { wrapper });
      await act(async () => {});

      vi.mocked(ManageAuthToken.removeToken).mockClear();

      act(() => {
        window.dispatchEvent(
          new StorageEvent("storage", {
            key: "SOME_OTHER_KEY",
            newValue: null,
          }),
        );
      });

      expect(ManageAuthToken.removeToken).not.toHaveBeenCalled();
      expect(assignSpy).not.toHaveBeenCalled();
    });

    it("ignores storage events that set a non-null token (e.g. login in another tab)", async () => {
      vi.mocked(ManageAuthToken.isTokenValid).mockReturnValue(false);

      renderHook(() => useAuth(), { wrapper });
      await act(async () => {});

      vi.mocked(ManageAuthToken.removeToken).mockClear();

      act(() => {
        window.dispatchEvent(
          new StorageEvent("storage", {
            key: "BENTO_AUTH_TOKEN",
            newValue: "fresh.jwt.token",
          }),
        );
      });

      expect(ManageAuthToken.removeToken).not.toHaveBeenCalled();
      expect(assignSpy).not.toHaveBeenCalled();
    });

    it("closes the channel on unmount", async () => {
      const { unmount } = renderHook(() => useAuth(), { wrapper });
      await act(async () => {});

      const channel = lastChannel;
      unmount();

      expect(channel?.close).toHaveBeenCalled();
    });

    it("falls back to storage event when BroadcastChannel is unavailable", async () => {
      // Simulate a browser without BroadcastChannel support.
      delete (globalThis as unknown as { BroadcastChannel?: unknown }).BroadcastChannel;

      Object.defineProperty(window, "sessionStorage", {
        value: { ...sessionStorage, clear: vi.fn() },
        writable: true,
        configurable: true,
      });
      vi.mocked(ManageAuthToken.isTokenValid).mockReturnValue(true);
      vi.mocked(useCurrentUser).mockReturnValue({
        data: createAuthUser(),
        isLoading: false,
        error: null,
      } as ReturnType<typeof useCurrentUser>);

      renderHook(() => useAuth(), { wrapper });
      await act(async () => {});

      // No channel was constructed.
      expect(lastChannel).toBeNull();

      act(() => {
        window.dispatchEvent(
          new StorageEvent("storage", {
            key: "BENTO_AUTH_TOKEN",
            newValue: null,
            oldValue: "active.jwt.token",
          }),
        );
      });

      expect(ManageAuthToken.removeToken).toHaveBeenCalled();
      expect(assignSpy).toHaveBeenCalledWith("/login");
    });

    it("redirects only once when both BroadcastChannel and storage event fire for the same logout", async () => {
      Object.defineProperty(window, "sessionStorage", {
        value: { ...sessionStorage, clear: vi.fn() },
        writable: true,
        configurable: true,
      });
      vi.mocked(ManageAuthToken.isTokenValid).mockReturnValue(true);
      vi.mocked(useCurrentUser).mockReturnValue({
        data: createAuthUser(),
        isLoading: false,
        error: null,
      } as ReturnType<typeof useCurrentUser>);

      // First call: token still present (first listener acts).
      // Subsequent calls: token gone (idempotency gate skips).
      vi.mocked(ManageAuthToken.getRawToken).mockReturnValueOnce("active.jwt.token").mockReturnValue(null);

      renderHook(() => useAuth(), { wrapper });
      await act(async () => {});

      act(() => {
        lastChannel?.onmessage?.(new MessageEvent("message", { data: { type: "logout" } }));
        window.dispatchEvent(
          new StorageEvent("storage", {
            key: "BENTO_AUTH_TOKEN",
            newValue: null,
            oldValue: "active.jwt.token",
          }),
        );
      });

      expect(assignSpy).toHaveBeenCalledTimes(1);
      expect(assignSpy).toHaveBeenCalledWith("/login");
    });

    it("setUser(null) broadcasts logout for cross-tab sync", async () => {
      Object.defineProperty(window, "sessionStorage", {
        value: { ...sessionStorage, clear: vi.fn() },
        writable: true,
        configurable: true,
      });
      vi.mocked(ManageAuthToken.isTokenValid).mockReturnValue(true);
      vi.mocked(useCurrentUser).mockReturnValue({
        data: createAuthUser(),
        isLoading: false,
        error: null,
      } as ReturnType<typeof useCurrentUser>);

      const { result } = renderHook(() => useAuth(), { wrapper });
      await act(async () => {});

      act(() => {
        result.current.setUser(null);
      });

      expect(lastChannel?.postMessage).toHaveBeenCalledWith({ type: "logout" });
      expect(ManageAuthToken.removeToken).toHaveBeenCalled();
      expect(result.current.isAuthenticated).toBe(false);
    });
  });

  describe("canAccess", () => {
    it("delegates to evaluatePolicy with current user", async () => {
      const user = createAuthUser({ role: "Admin" });
      vi.mocked(ManageAuthToken.isTokenValid).mockReturnValue(true);
      vi.mocked(useCurrentUser).mockReturnValue({
        data: user,
        isLoading: false,
        error: null,
      } as ReturnType<typeof useCurrentUser>);
      vi.mocked(evaluatePolicy).mockReturnValue(true);

      const { result } = renderHook(() => useAuth(), { wrapper });

      await act(async () => {});

      const canAccess = result.current.canAccess("VIEW_PAGE" as never);

      expect(evaluatePolicy).toHaveBeenCalledWith(user, "VIEW_PAGE", undefined);
      expect(canAccess).toBe(true);
    });

    it("passes null user to evaluatePolicy when not authenticated", async () => {
      vi.mocked(ManageAuthToken.isTokenValid).mockReturnValue(false);
      vi.mocked(evaluatePolicy).mockReturnValue(false);

      const { result } = renderHook(() => useAuth(), { wrapper });

      await act(async () => {});

      result.current.canAccess("EDIT_CONTENT" as never);

      expect(evaluatePolicy).toHaveBeenCalledWith(null, "EDIT_CONTENT", undefined);
    });
  });
});
