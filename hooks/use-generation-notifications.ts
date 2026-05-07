"use client";

import { useCallback, useRef } from "react";
import { useBrowserNotification } from "./use-browser-notification";
import { useNotificationSound } from "./use-notification-sound";

export function useGenerationNotifications() {
  const { playSound, soundEnabled, toggleSound } = useNotificationSound();
  const { requestPermission, sendNotification, permissionState } = useBrowserNotification();
  const hasRequestedPermission = useRef(false);

  // Request notification permission lazily on first generation trigger
  const ensurePermission = useCallback(() => {
    if (!hasRequestedPermission.current && permissionState === "default") {
      hasRequestedPermission.current = true;
      requestPermission();
    }
  }, [permissionState, requestPermission]);

  const notifyGenerationComplete = useCallback(
    (contentType: string) => {
      const label = contentType.charAt(0).toUpperCase() + contentType.slice(1).toLowerCase();

      // Play completion sound
      playSound();

      // Send browser notification if tab is hidden
      sendNotification(`${label} Ready`, `Your ${label.toLowerCase()} has been generated successfully.`);
    },
    [playSound, sendNotification],
  );

  return {
    notifyGenerationComplete,
    ensurePermission,
    soundEnabled,
    toggleSound,
  };
}
