/**
 * Date Utility Tests
 *
 * Why this matters:
 * - ensureUtcTimestamp / parseBackendTimestamp handle the classic
 *   "backend sends datetime without Z suffix" problem. If broken,
 *   every date in the app shifts by the user's timezone offset.
 *   A user in UTC+5 sees posts scheduled 5 hours wrong.
 * - formatDateForBackend strips the Z and milliseconds. If the format
 *   changes, the backend rejects or misparses every scheduled date.
 * - isTokenExpired treats invalid dates as expired for safety.
 *   If someone "fixes" this to be lenient, expired tokens get accepted.
 */
import {
  formatDateForBackend,
  formatLocalDate,
  formatToUTCDate,
  ensureUtcTimestamp,
  parseBackendTimestamp,
  getLocalDatetimeMin,
  formatDate,
  isTokenExpired,
  getDaysUntilExpiry,
} from "../date";

describe("ensureUtcTimestamp", () => {
  it("appends Z to timestamps without timezone suffix", () => {
    expect(ensureUtcTimestamp("2026-03-08T10:00:00")).toBe(
      "2026-03-08T10:00:00Z"
    );
  });

  it("leaves timestamps with Z suffix unchanged", () => {
    expect(ensureUtcTimestamp("2026-03-08T10:00:00Z")).toBe(
      "2026-03-08T10:00:00Z"
    );
  });

  it("handles lowercase z suffix", () => {
    expect(ensureUtcTimestamp("2026-03-08T10:00:00z")).toBe(
      "2026-03-08T10:00:00z"
    );
  });

  it("returns empty/falsy values as-is", () => {
    expect(ensureUtcTimestamp("")).toBe("");
  });
});

describe("parseBackendTimestamp", () => {
  it("parses timestamp without Z as UTC (not local time)", () => {
    // "2026-03-08T12:00:00" from backend is UTC
    // Without ensureUtcTimestamp, JS would parse this as LOCAL time
    const result = parseBackendTimestamp("2026-03-08T12:00:00");

    // The result should be 12:00 UTC regardless of test runner's timezone
    expect(result.getUTCHours()).toBe(12);
    expect(result.getUTCMinutes()).toBe(0);
  });

  it("parses timestamp with Z correctly", () => {
    const result = parseBackendTimestamp("2026-03-08T12:00:00Z");
    expect(result.getUTCHours()).toBe(12);
  });
});

describe("formatLocalDate", () => {
  it("returns YYYY-MM-DD using local date parts", () => {
    // new Date(year, month, day) uses local timezone
    const date = new Date(2026, 3, 20); // Apr 20 local
    expect(formatLocalDate(date)).toBe("2026-04-20");
  });

  it("reflects what the user picked, not UTC equivalent", () => {
    // UTC+6 user picks Apr 20 00:00 local = Apr 19 18:00 UTC
    // formatLocalDate should still return Apr 20
    const date = new Date(2026, 3, 20, 0, 0, 0); // Apr 20 00:00 local
    expect(formatLocalDate(date)).toBe("2026-04-20");
  });

  it("matches YYYY-MM-DD format", () => {
    expect(formatLocalDate(new Date())).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});

describe("formatToUTCDate", () => {
  it("returns UTC date in YYYY-MM-DD format by default", () => {
    const date = new Date("2026-04-20T00:00:00Z");
    expect(formatToUTCDate(date)).toBe("2026-04-20");
  });

  it("UTC+6 user at 3AM Apr 20 local = Apr 19 21:00 UTC → returns Apr 19", () => {
    const date = new Date("2026-04-19T21:00:00Z");
    expect(formatToUTCDate(date)).toBe("2026-04-19");
  });

  it("pads month and day with leading zeros", () => {
    const date = new Date("2026-01-05T12:00:00Z");
    expect(formatToUTCDate(date)).toBe("2026-01-05");
  });

  it("returns exactly 10 characters with default format", () => {
    expect(formatToUTCDate(new Date())).toHaveLength(10);
  });

  it("matches YYYY-MM-DD format by default", () => {
    expect(formatToUTCDate(new Date())).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it("accepts custom format string", () => {
    const date = new Date("2026-04-20T00:00:00Z");
    expect(formatToUTCDate(date, "dd/MM/yyyy")).toBe("20/04/2026");
  });

  it("custom format reflects UTC, not local time", () => {
    // Apr 19 21:00 UTC → UTC date is Apr 19, month 04
    const date = new Date("2026-04-19T21:00:00Z");
    expect(formatToUTCDate(date, "MM-dd-yyyy")).toBe("04-19-2026");
  });
});

describe("formatDateForBackend", () => {
  it("returns YYYY-MM-DDTHH:mm:ss format without Z", () => {
    const date = new Date("2026-06-15T14:30:45.123Z");
    const result = formatDateForBackend(date);

    expect(result).toBe("2026-06-15T14:30:45");
    expect(result).not.toContain("Z");
    expect(result).not.toContain(".");
  });

  it("output is exactly 19 characters (YYYY-MM-DDTHH:mm:ss)", () => {
    const result = formatDateForBackend(new Date());
    expect(result).toHaveLength(19);
  });

  it("preserves UTC time (not local)", () => {
    const date = new Date("2026-01-01T00:00:00Z");
    const result = formatDateForBackend(date);
    // Should start with 2026-01-01T00:00:00 in UTC
    expect(result).toBe("2026-01-01T00:00:00");
  });
});

describe("getLocalDatetimeMin", () => {
  it("returns format compatible with datetime-local input", () => {
    const result = getLocalDatetimeMin();
    // Format: YYYY-MM-DDTHH:mm
    expect(result).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/);
  });

  it("does not include seconds or timezone", () => {
    const result = getLocalDatetimeMin();
    // Should be exactly 16 chars: YYYY-MM-DDTHH:mm
    expect(result).toHaveLength(16);
  });
});

describe("isTokenExpired", () => {
  it("returns true for past dates", () => {
    expect(isTokenExpired("2020-01-01T00:00:00Z")).toBe(true);
  });

  it("returns false for future dates", () => {
    expect(isTokenExpired("2099-12-31T23:59:59Z")).toBe(false);
  });

  it("returns true for invalid date strings (fail-safe)", () => {
    expect(isTokenExpired("not-a-date")).toBe(true);
  });

  it("returns true for empty string (fail-safe)", () => {
    expect(isTokenExpired("")).toBe(true);
  });
});

describe("getDaysUntilExpiry", () => {
  it("returns positive number for future dates", () => {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 10);
    const result = getDaysUntilExpiry(futureDate.toISOString());
    // Should be approximately 10 (could be 9 depending on time of day)
    expect(result).toBeGreaterThanOrEqual(9);
    expect(result).toBeLessThanOrEqual(10);
  });

  it("returns negative number for past dates", () => {
    const pastDate = new Date();
    pastDate.setDate(pastDate.getDate() - 5);
    const result = getDaysUntilExpiry(pastDate.toISOString());
    expect(result).toBeLessThan(0);
  });

  it("returns -999 for invalid dates (sentinel value)", () => {
    expect(getDaysUntilExpiry("garbage")).toBe(-999);
  });

  it("returns -999 for empty string", () => {
    expect(getDaysUntilExpiry("")).toBe(-999);
  });
});

describe("formatDate", () => {
  it("returns a human-readable date string", () => {
    const result = formatDate("2026-06-15T14:30:00");
    // Should contain year, month abbreviation, and day
    expect(result).toContain("2026");
    expect(result).toContain("15");
  });
});
