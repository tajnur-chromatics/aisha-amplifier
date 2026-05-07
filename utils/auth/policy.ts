import { AuthUser } from "@/types/auth";
import { Action, ResourceAttributes, ACTIONS, ROLES } from "@/constants/auth";

/**
 * Policy Decision Point (PDP)
 * Evaluates if a user has permission to perform an action on a resource based on defined policies.
 *
 * @param user The authenticated user object (or null if not authenticated).
 * @param action The action being attempted.
 * @param resource Optional attributes of the resource being accessed.
 * @returns boolean True if access is permitted, false otherwise.
 */
export const evaluatePolicy = (
  user: AuthUser | null,
  action: Action,
  resource?: ResourceAttributes
): boolean => {
  // Rule 1: Handle unauthenticated users (guests)
  // Example: Allow guests to view public pages (adjust as needed)
  const guestActions: Action[] = [ACTIONS.VIEW_PAGE]; // Define actions guests can perform
  if (!user) {
    // Allow specific guest actions on specific resource types, otherwise deny.
    return (
      guestActions.includes(action) && resource?.resourceType === "public_page"
    );
    // Or simply: return false; if guests have no permissions.
  }

  // Rule 2: Super Admins can do anything (optional, but common)
  // Ensure ROLES.ADMIN is correctly imported and used
  if (user.role.includes(ROLES.SuperAdmin)) {
    return true;
  }

  // --- Policy Definitions ---
  // This is where you define your specific ABAC rules.
  // As this grows, refactor into feature-specific policy functions
  // e.g., evaluateCampaignPolicy(user, action, resource), evaluateUserProfilePolicy(...)
  return true;
};
