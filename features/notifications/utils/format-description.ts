import type { NotificationMetaData } from "../types/notification-types";

export interface FormattedDescription {
  /** The main message (what happened) */
  summary: string;
  /** The error reason (why it happened) — null for non-error notifications */
  reason: string | null;
  /** Technical error code from metadata — null if not available */
  errorCode: string | null;
}

/**
 * Extracts a human-readable error message from a nested JSON error string.
 * Handles Facebook/Meta API error format: {"error":{"message":"..."}}
 */
function extractErrorMessage(raw: string): string | null {
  try {
    const parsed = JSON.parse(raw);
    if (parsed?.error?.message) return parsed.error.message;
    if (parsed?.message) return parsed.message;
    return null;
  } catch {
    return null;
  }
}

/**
 * Splits the raw description + metadata into structured parts for display.
 *
 * For error notifications with JSON error blobs, extracts:
 * - summary: "Failed to publish a Educational Image post on Rahuaoil"
 * - reason: "Error validating access token: The session has been invalidated..."
 * - errorCode: "PHOTO_UPLOAD_ERROR"
 *
 * For normal notifications, returns the description as-is with no reason.
 */
export function formatNotificationDescription(
  description: string,
  meta: NotificationMetaData | null,
): FormattedDescription {
  const errorCode = meta?.ErrorCode ?? null;

  // GuardrailBlocked notifications use a dedicated Reason field.
  // Strip "Reason: ..." from the description to avoid showing it twice.
  if (meta?.Reason) {
    const reasonIndex = description.indexOf(" Reason: ");
    const summary =
      reasonIndex !== -1 ? description.slice(0, reasonIndex) : description;
    return { summary, reason: meta.Reason, errorCode };
  }

  // Try to split at the JSON error boundary in the description
  const errorJsonIndex = description.indexOf(" Error: {");

  if (meta?.ErrorMessage) {
    const summary =
      errorJsonIndex !== -1
        ? description.slice(0, errorJsonIndex)
        : description;
    const reason = extractErrorMessage(meta.ErrorMessage);
    return { summary, reason, errorCode };
  }

  if (errorJsonIndex !== -1) {
    const summary = description.slice(0, errorJsonIndex);
    const jsonPart = description.slice(errorJsonIndex + " Error: ".length);
    const reason = extractErrorMessage(jsonPart);
    return { summary, reason, errorCode };
  }

  return { summary: description, reason: null, errorCode };
}
