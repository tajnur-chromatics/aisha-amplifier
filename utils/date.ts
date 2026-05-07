import { isPast, differenceInDays, parseISO, isValid, format as dateFnsFormat } from "date-fns";

/**
 * Format a Date object to backend format (YYYY-MM-DDTHH:mm:ss) in UTC
 * Converts the user's local time to UTC for backend storage
 *
 * @param date Date object to format (in local timezone)
 * @returns Formatted date string in UTC (without 'Z' suffix)
 */
export function formatDateForBackend(date: Date): string {
  // Convert to UTC ISO string and remove the 'Z' suffix
  // Backend expects: YYYY-MM-DDTHH:mm:ss in UTC
  return date.toISOString().slice(0, 19);
}

/**
 * Ensures a timestamp string has a 'Z' suffix for proper UTC timezone handling
 *
 * @param timestamp ISO date string that may be missing the 'Z' suffix
 * @returns Timestamp with 'Z' suffix if it was missing
 */
export function ensureUtcTimestamp(timestamp: string): string {
  if (!timestamp) return timestamp;

  // Already has Z suffix
  if (timestamp.endsWith('Z') || timestamp.endsWith('z')) return timestamp;

  // Already has timezone offset like +05:30 or -06:00
  if (/[+-]\d{2}:\d{2}$/.test(timestamp)) return timestamp;

  return timestamp + 'Z';
}

/**
 * Safely parse a backend timestamp and return Date object in local timezone
 * Ensures the timestamp has 'Z' suffix so JavaScript interprets it as UTC,
 * then automatically converts to the user's local timezone
 *
 * @param timestamp ISO date string from backend (may or may not have 'Z' suffix)
 * @returns Date object representing the timestamp in local timezone
 */
export function parseBackendTimestamp(timestamp: string): Date {
  return new Date(ensureUtcTimestamp(timestamp));
}

/**
 * Format a Date to YYYY-MM-DD using the user's local timezone.
 * Use when the value should reflect what the user selected (e.g. date pickers),
 * not the UTC equivalent.
 *
 * @param date Date object
 * @returns Local date string in YYYY-MM-DD format
 */
export function formatLocalDate(date: Date): string {
  return dateFnsFormat(date, "yyyy-MM-dd");
}

/**
 * Format a Date to a UTC date string. Takes local datetime, converts to UTC,
 * then formats using the given date-fns format string.
 *
 * @param date Local Date object
 * @param formatStr date-fns format string (default: "yyyy-MM-dd")
 * @returns Date formatted in UTC
 */
export function formatToUTCDate(date: Date, formatStr = "yyyy-MM-dd"): string {
  // Construct a date where local parts === UTC parts of the original,
  // so dateFnsFormat (which reads local parts) outputs the UTC representation.
  const utcAsLocal = new Date(
    date.getUTCFullYear(),
    date.getUTCMonth(),
    date.getUTCDate(),
    date.getUTCHours(),
    date.getUTCMinutes(),
    date.getUTCSeconds(),
  );
  return dateFnsFormat(utcAsLocal, formatStr);
}

/**
 * Get current local time formatted for datetime-local input's min attribute
 * Returns format: YYYY-MM-DDTHH:mm (without seconds or timezone)
 *
 * @returns Current local datetime string suitable for datetime-local min attribute
 */
export function getLocalDatetimeMin(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');

  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

/**
 * Format a date string to a user-friendly format
 * Uses parseBackendTimestamp to ensure proper UTC to local timezone conversion
 *
 * @param dateString ISO date string from backend (UTC)
 * @returns Formatted date string in user's local timezone
 */
export function formatDate(dateString: string): string {
  return parseBackendTimestamp(dateString).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

/**
 * Format a date string to a user-friendly format including time
 * Uses parseBackendTimestamp to ensure proper UTC to local timezone conversion
 *
 * @param dateString ISO date string from backend (UTC)
 * @returns Formatted date and time string in user's local timezone
 */
export function formatDateTime(dateString: string): string {
  return parseBackendTimestamp(dateString).toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

/**
 * Check if a token has expired based on UTC expiry date
 *
 * @param expiresAtUtc ISO date string in UTC format
 * @returns True if the token has expired
 */
export function isTokenExpired(expiresAtUtc: string): boolean {
  const expiryDate = parseISO(expiresAtUtc);
  if (!isValid(expiryDate)) {
    console.error("Invalid expiry date:", expiresAtUtc);
    return true; // Treat invalid dates as expired for safety
  }
  return isPast(expiryDate);
}

/**
 * Calculate days until token expiry
 *
 * @param expiresAtUtc ISO date string in UTC format
 * @returns Number of days until expiry (negative if already expired)
 */
export function getDaysUntilExpiry(expiresAtUtc: string): number {
  const expiryDate = parseISO(expiresAtUtc);
  if (!isValid(expiryDate)) {
    console.error("Invalid expiry date:", expiresAtUtc);
    return -999; // Return large negative number to indicate invalid/expired state
  }
  const now = new Date();
  return differenceInDays(expiryDate, now);
}
