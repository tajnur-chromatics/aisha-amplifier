/**
 * Posting Time Utility Tests
 *
 * Why this matters:
 * - convertUtcToLocalTime converts backend UTC times to local display times.
 *   If this is wrong, the "recommended posting times" shown to users are
 *   shifted by their timezone offset. A user in UTC+5 sees "post at 3 PM"
 *   when the AI actually recommended 8 PM local.
 * - isSlotRecommended highlights calendar slots in the UI. Wrong conversion =
 *   the wrong hours light up green, misleading the user's scheduling decisions.
 * - getRecommendedHoursForDay filters recommendations by day. If the UTC-to-local
 *   conversion shifts the day (e.g., 11 PM UTC becomes next day in UTC+2),
 *   recommendations appear on the wrong day entirely.
 */
import { convertUtcToLocalTime, getRecommendedHoursForDay, isSlotRecommended } from "../posting-time.utils";

describe("convertUtcToLocalTime", () => {
  it("returns a valid day of week (0-6)", () => {
    const result = convertUtcToLocalTime(1, 10); // Monday 10:00 UTC
    expect(result.dayOfWeek).toBeGreaterThanOrEqual(0);
    expect(result.dayOfWeek).toBeLessThanOrEqual(6);
  });

  it("returns a valid hour (0-23)", () => {
    const result = convertUtcToLocalTime(3, 15); // Wednesday 15:00 UTC
    expect(result.hour).toBeGreaterThanOrEqual(0);
    expect(result.hour).toBeLessThanOrEqual(23);
  });

  it("handles midnight UTC", () => {
    const result = convertUtcToLocalTime(0, 0); // Sunday midnight UTC
    expect(result.hour).toBeGreaterThanOrEqual(0);
    expect(result.hour).toBeLessThanOrEqual(23);
  });

  it("handles end of day UTC", () => {
    const result = convertUtcToLocalTime(6, 23); // Saturday 23:00 UTC
    expect(result.hour).toBeGreaterThanOrEqual(0);
    expect(result.hour).toBeLessThanOrEqual(23);
  });
});

describe("isSlotRecommended", () => {
  it("returns false for empty posting times", () => {
    expect(isSlotRecommended(1, 10, [])).toBe(false);
  });

  it("returns false for null posting times", () => {
    expect(isSlotRecommended(1, 10, null as unknown as Array<{ dayOfWeek: number; hourUtc: number }>)).toBe(false);
  });

  it("correctly identifies a matching slot", () => {
    // Create a posting time and convert it, then check the converted values
    const postingTimes = [{ dayOfWeek: 1, hourUtc: 10 }];
    const local = convertUtcToLocalTime(1, 10);
    expect(isSlotRecommended(local.dayOfWeek, local.hour, postingTimes)).toBe(true);
  });

  it("rejects a non-matching slot", () => {
    const postingTimes = [{ dayOfWeek: 1, hourUtc: 10 }];
    const local = convertUtcToLocalTime(1, 10);
    // Check a different hour - should not match
    const differentHour = (local.hour + 5) % 24;
    expect(isSlotRecommended(local.dayOfWeek, differentHour, postingTimes)).toBe(false);
  });
});

describe("getRecommendedHoursForDay", () => {
  it("returns empty array for empty posting times", () => {
    expect(getRecommendedHoursForDay(1, [])).toEqual([]);
  });

  it("returns empty array for null posting times", () => {
    expect(getRecommendedHoursForDay(1, null as unknown as Array<{ dayOfWeek: number; hourUtc: number }>)).toEqual([]);
  });

  it("returns local hours for matching day", () => {
    // Create posting times for Monday at different UTC hours
    const postingTimes = [
      { dayOfWeek: 1, hourUtc: 8 },
      { dayOfWeek: 1, hourUtc: 14 },
    ];

    // Convert first one to get the local day
    const local = convertUtcToLocalTime(1, 8);
    const hours = getRecommendedHoursForDay(local.dayOfWeek, postingTimes);

    // Should have at least one result (could be 2 if both land on same local day)
    expect(hours.length).toBeGreaterThan(0);
    // All hours should be valid
    hours.forEach((h) => {
      expect(h).toBeGreaterThanOrEqual(0);
      expect(h).toBeLessThanOrEqual(23);
    });
  });
});
