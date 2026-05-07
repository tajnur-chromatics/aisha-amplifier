"use client";

import { useQueryClient } from "@tanstack/react-query";
import React, { createContext, useContext, useEffect, useRef, useState } from "react";
// Import Action and ResourceAttributes types
import { Action, ResourceAttributes } from "@/constants/auth";
import { useCurrentUser } from "@/hooks/use-current-user";
import { AuthState, AuthUser } from "@/types/auth";
import { AUTH_TOKEN_KEY, ManageAuthToken } from "@/utils/auth/manage-auth-token";
// Import the extracted policy evaluation logic
import { evaluatePolicy } from "@/utils/auth/policy"; // Adjusted path

const AUTH_CHANNEL_NAME = "bento-auth";
const LOGOUT_REDIRECT_PATH = "/login";

type AuthChannelMessage = { type: "logout" };

interface AuthContextType extends Omit<AuthState, "user"> {
  user: AuthUser | null;
  isServerError: boolean;
  setUser: (user: AuthUser | null) => void;
  canAccess: (action: Action, resource?: ResourceAttributes) => boolean;
  logout: () => void;
}

const initialState: AuthState = {
  isAuthenticated: false,
  user: null,
  isLoading: true,
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AuthState>(initialState);
  const queryClient = useQueryClient();
  const { data: currentUser, isLoading: isCurrentUserLoading, error } = useCurrentUser();
  const authChannelRef = useRef<BroadcastChannel | null>(null);
  useEffect(() => {
    const initializeAuth = () => {
      const isTokenValid = ManageAuthToken.isTokenValid();

      if (!isTokenValid) {
        // If an expired token exists, perform full cleanup
        if (ManageAuthToken.getRawToken()) {
          ManageAuthToken.removeToken();
          queryClient.clear();
          sessionStorage.clear();
        }
        setState({
          isAuthenticated: false,
          user: null,
          isLoading: false,
        });
        return;
      }

      // If token is valid but we're still loading current user data
      if (isCurrentUserLoading) {
        setState((prev) => ({
          ...prev,
          isLoading: true,
        }));
        return;
      }

      // If we have current user data from API
      if (currentUser) {
        setState({
          isAuthenticated: true,
          user: currentUser,
          isLoading: false,
        });
        return;
      }

      // If API call failed but token exists, try to decode user from JWT
      if (error) {
        const isNetworkOrServerError = !("response" in error && error.response);
        const userFromToken = ManageAuthToken.getUser() as AuthUser | null;
        setState({
          isAuthenticated: !!userFromToken,
          user: userFromToken,
          isLoading: false,
          isServerError: isNetworkOrServerError,
        });
        return;
      }
    };

    initializeAuth();
  }, [currentUser, isCurrentUserLoading, error, queryClient]);

  // Single source of truth for tearing down local auth state. Used by both the
  // originating tab (via logout) and remote tabs (via handleRemoteLogout) so
  // the cleanup steps cannot drift between paths.
  const clearAuthState = () => {
    ManageAuthToken.removeToken();
    queryClient.clear();
    sessionStorage.clear();
    setState({ isAuthenticated: false, user: null, isLoading: false });
  };

  const setUser = (user: AuthUser | null) => {
    if (user) {
      // Clear all React Query cache on login to ensure fresh data
      queryClient.clear();
      setState({ isAuthenticated: true, user, isLoading: false });
    } else {
      // Route the null path through logout() so cross-tab sync stays consistent.
      logout();
    }
  };

  const canAccess = (action: Action, resource?: ResourceAttributes): boolean => {
    return evaluatePolicy(state.user, action, resource);
  };

  const logout = () => {
    // Notify other tabs before clearing local state so they can sync.
    authChannelRef.current?.postMessage({ type: "logout" } satisfies AuthChannelMessage);
    clearAuthState();
  };

  // Listen for 401 responses from the API interceptor to trigger logout.
  // Deferred via queueMicrotask so the 401 rejection propagates to React Query
  // first, before logout() calls queryClient.clear() and destroys query observers.
  useEffect(() => {
    const handleUnauthorized = () => {
      queueMicrotask(() => logout());
    };
    window.addEventListener("auth:unauthorized", handleUnauthorized);
    return () => {
      window.removeEventListener("auth:unauthorized", handleUnauthorized);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Cross-tab logout sync. BroadcastChannel handles in-app logouts; the storage
  // event covers tampering paths that bypass it (e.g. devtools clearing the
  // token). Originator does not react to its own signals - only remote tabs do.
  // See docs/CROSS-TAB-LOGOUT.md for the full design.
  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleRemoteLogout = () => {
      // Idempotency gate: if the token is already gone, another listener (or
      // a previous fire of this same handler) has already run cleanup. Skip to
      // avoid duplicate window.location.assign() calls when both
      // BroadcastChannel and storage event fire for the same logout.
      if (!ManageAuthToken.getRawToken()) return;
      clearAuthState();
      window.location.assign(LOGOUT_REDIRECT_PATH);
    };

    let channel: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== "undefined") {
      channel = new BroadcastChannel(AUTH_CHANNEL_NAME);
      authChannelRef.current = channel;
      channel.onmessage = (event: MessageEvent<AuthChannelMessage>) => {
        if (event.data?.type === "logout") {
          handleRemoteLogout();
        }
      };
    }

    const handleStorage = (event: StorageEvent) => {
      // Fires only in *other* tabs when localStorage changes, so it's safe to
      // act on token removal without echoing back to the originator.
      if (event.key === AUTH_TOKEN_KEY && event.newValue === null) {
        handleRemoteLogout();
      }
    };
    window.addEventListener("storage", handleStorage);

    return () => {
      window.removeEventListener("storage", handleStorage);
      channel?.close();
      authChannelRef.current = null;
    };
    // clearAuthState is stable within a render and only reads queryClient/setState.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryClient]);

  return (
    <AuthContext.Provider
      value={{
        ...state,
        user: state.user,
        isServerError: !!state.isServerError,
        setUser,
        canAccess,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
