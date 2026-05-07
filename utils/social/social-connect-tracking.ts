/**
 * Utility for tracking social media connection modal state
 * Handles localStorage operations for social connect reminders
 */

const SOCIAL_CONNECT_KEYS = {
  HAS_VISITED_SOCIAL_SETTINGS: "aisha_has_visited_social_settings",
  LAST_DISMISSED_TIME: "aisha_social_modal_last_dismissed",
} as const;

/**
 * Check if user has visited the social settings tab
 */
export const hasVisitedSocialSettings = (): boolean => {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(SOCIAL_CONNECT_KEYS.HAS_VISITED_SOCIAL_SETTINGS) === "true";
};

/**
 * Mark that user has visited social settings tab
 * This permanently dismisses the connect modal
 */
export const setVisitedSocialSettings = (): void => {
  if (typeof window === "undefined") return;
  localStorage.setItem(SOCIAL_CONNECT_KEYS.HAS_VISITED_SOCIAL_SETTINGS, "true");
};

/**
 * Get the timestamp when user last dismissed the modal
 */
export const getLastDismissedTime = (): number | null => {
  if (typeof window === "undefined") return null;
  const timestamp = localStorage.getItem(SOCIAL_CONNECT_KEYS.LAST_DISMISSED_TIME);
  return timestamp ? parseInt(timestamp, 10) : null;
};

/**
 * Record when user clicked "Not Now, Remind Me Later"
 */
export const setLastDismissedTime = (): void => {
  if (typeof window === "undefined") return;
  localStorage.setItem(SOCIAL_CONNECT_KEYS.LAST_DISMISSED_TIME, Date.now().toString());
};

/**
 * Determine if the social connect modal should be shown
 * 
 * Rules:
 * - Don't show if user has visited social settings tab
 * - Show if user has never dismissed the modal
 * - Show if 24+ hours have passed since last dismissal
 */
export const shouldShowConnectModal = (): boolean => {
  if (typeof window === "undefined") return false;
  
  // If user has visited social settings, never show modal again
  if (hasVisitedSocialSettings()) {
    return false;
  }

  const lastDismissedTime = getLastDismissedTime();
  
  // If user has never dismissed the modal, show it
  if (lastDismissedTime === null) {
    return true;
  }

  // Check if 24 hours (86400000 milliseconds) have passed since last dismissal
  const twentyFourHours = 24 * 60 * 60 * 1000;
  const timeSinceLastDismissal = Date.now() - lastDismissedTime;
  
  return timeSinceLastDismissal >= twentyFourHours;
};

/**
 * Clear all social connect tracking data (useful for testing)
 */
export const clearSocialConnectTracking = (): void => {
  if (typeof window === "undefined") return;
  localStorage.removeItem(SOCIAL_CONNECT_KEYS.HAS_VISITED_SOCIAL_SETTINGS);
  localStorage.removeItem(SOCIAL_CONNECT_KEYS.LAST_DISMISSED_TIME);
};