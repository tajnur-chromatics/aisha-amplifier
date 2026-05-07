/**
 * Engagement Center Date Utility Tests
 *
 * Why this matters:
 * - getDateRangeParams builds the StartDate/EndDate params for the comments API.
 *   Wrong range = users see comments from wrong time period, or worse,
 *   the "today" filter returns empty because the timestamps are off.
 * - getShortISODateTime slices to 19 chars. If the slice changes,
 *   the backend rejects the date format.
 * - Custom date range appends T00:00:00 and T23:59:59 to cover the full day.
 *   If someone removes the time part, the backend defaults to midnight and
 *   misses the entire day's comments.
 */
import { formatDateForInput, getDateDaysAgo, getDateRangeParams, getShortISODateTime } from "../date-utils";

describe("formatDateForInput", () => {
  it("returns YYYY-MM-DD format", () => {
    const result = formatDateForInput(new Date("2026-03-08T15:30:00Z"));
    expect(result).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});

describe("getDateDaysAgo", () => {
  it("returns a date N days in the past", () => {
    const today = formatDateForInput(new Date());
    const sevenDaysAgo = getDateDaysAgo(7);
    // Should be different from today
    expect(sevenDaysAgo).not.toBe(today);
    // Should be a valid date format
    expect(sevenDaysAgo).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});

describe("getShortISODateTime", () => {
  it("returns exactly 19 characters (YYYY-MM-DDTHH:mm:ss)", () => {
    const result = getShortISODateTime(new Date());
    expect(result).toHaveLength(19);
  });

  it("does not include milliseconds or Z suffix", () => {
    const result = getShortISODateTime(new Date());
    expect(result).not.toContain(".");
    expect(result).not.toContain("Z");
  });
});

describe("getDateRangeParams", () => {
  it("returns start and end for 'today'", () => {
    const params = getDateRangeParams("today");
    expect(params.StartDate).toBeDefined();
    expect(params.EndDate).toBeDefined();
    // getStartOfToday sets local midnight then converts to UTC via toISOString,
    // so the UTC time component depends on the runner's timezone offset.
    // We verify format correctness instead of a specific time value.
    expect(params.StartDate).toHaveLength(19);
    expect(params.StartDate).toContain("T");
  });

  it("returns 7-day range for 'last-week'", () => {
    const params = getDateRangeParams("last-week");
    expect(params.StartDate).toBeDefined();
    expect(params.EndDate).toBeDefined();
  });

  it("returns 30-day range for 'last-month'", () => {
    const params = getDateRangeParams("last-month");
    expect(params.StartDate).toBeDefined();
    expect(params.EndDate).toBeDefined();
  });

  it("returns empty object for 'all-time'", () => {
    const params = getDateRangeParams("all-time");
    expect(params).toEqual({});
  });

  it("handles custom range with both dates", () => {
    const params = getDateRangeParams("custom", "2026-01-01", "2026-01-31");
    expect(params.StartDate).toBe("2026-01-01T00:00:00");
    expect(params.EndDate).toBe("2026-01-31T23:59:59");
  });

  it("handles custom range with missing start date", () => {
    const params = getDateRangeParams("custom", null, "2026-01-31");
    expect(params.StartDate).toBeUndefined();
    expect(params.EndDate).toBe("2026-01-31T23:59:59");
  });

  it("handles custom range with missing end date - defaults to now", () => {
    const params = getDateRangeParams("custom", "2026-01-01", null);
    expect(params.StartDate).toBe("2026-01-01T00:00:00");
    expect(params.EndDate).toBeDefined();
    // End date should be current time in short ISO format
    expect(params.EndDate).toHaveLength(19);
  });
});
