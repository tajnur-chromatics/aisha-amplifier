"use client";

import { useCallback, useState } from "react";

type PermissionState = "default" | "granted" | "denied" | "unsupported";

export function useBrowserNotification() {
  const [permissionState, setPermissionState] = useState<PermissionState>(() => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      return "unsupported";
    }
    return Notification.permission as PermissionState;
  });

  const requestPermission = useCallback(async () => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      return "unsupported" as const;
    }

    if (Notification.permission === "granted") {
      setPermissionState("granted");
      return "granted" as const;
    }

    if (Notification.permission === "denied") {
      setPermissionState("denied");
      return "denied" as const;
    }

    const result = await Notification.requestPermission();
    setPermissionState(result as PermissionState);
    return result as PermissionState;
  }, []);

  const sendNotification = useCallback((title: string, body: string) => {
    // Only send when tab is hidden and permission is granted
    // Check Notification.permission directly (live value) to avoid stale closure issues
    if (
      typeof window === "undefined" ||
      !("Notification" in window) ||
      document.hasFocus() ||
      Notification.permission !== "granted"
    ) {
      return;
    }

    try {
      new Notification(title, {
        body,
        icon: "/logo.png",
      });
    } catch {
      // Silently ignore - notification API may fail in some contexts
    }
  }, []);

  return { requestPermission, sendNotification, permissionState };
}
