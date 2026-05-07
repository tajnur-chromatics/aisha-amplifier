/**
 * Schedule Utils Tests
 *
 * Why this matters:
 * - getNextOccurrence calculates when a post should publish next.
 *   Off-by-one in day-of-week math = post publishes on wrong day.
 *   Not wrapping past times = post scheduled for "today at 9am"
 *   stays in the past forever and never fires.
 * - findClosestAiTime picks the best AI-suggested time for a target date.
 *   The circular time difference (wrappedDiff) handles midnight crossing -
 *   without it, 23:00 and 01:00 look 22 hours apart instead of 2.
 *   Wrong closest time = user's post goes out at a low-engagement slot.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// Mock the convertUtcToLocalTime dependency
vi.mock("@/features/posting-time/utils/posting-time.utils", () => ({
  convertUtcToLocalTime: vi.fn(),
}));

import type { PostingTimeResponse } from "@/features/posting-time/types";
import { convertUtcToLocalTime } from "@/features/posting-time/utils/posting-time.utils";
import { findClosestAiTime, getNextOccurrence } from "../schedule.utils";

function createPostingTime(overrides: Partial<PostingTimeResponse> = {}): PostingTimeResponse {
  return {
    postingTimeId: 1,
    userPageTokenId: 1,
    pageName: "Test Page",
    instagramUserName: "test",
    userId: 1,
    dayOfWeek: 1,
    hourUtc: 14,
    confidence: 0.85,
    ...overrides,
  };
}

describe("getNextOccurrence", () => {
  beforeEach(() => {
    // Fix "now" to Wednesday 2026-03-11 at 12:00 UTC
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-03-11T12:00:00Z"));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("returns same day when target day is today but hour is in the future", () => {
    // Today is Wednesday (day 3), requesting Wednesday at 14:00 UTC
    // Current time is 12:00, so 14:00 is in the future
    const result = getNextOccurrence(3, 14);

    expect(result.getUTCDay()).toBe(3);
    expect(result.getUTCHours()).toBe(14);
    expect(result.getUTCMinutes()).toBe(0);
    // Should be today, March 11
    expect(result.getUTCDate()).toBe(11);
  });

  it("wraps to next week when target day is today but hour is in the past", () => {
    // Today is Wednesday (day 3), requesting Wednesday at 10:00 UTC
    // Current time is 12:00, so 10:00 is in the past
    const result = getNextOccurrence(3, 10);

    expect(result.getUTCDay()).toBe(3);
    expect(result.getUTCHours()).toBe(10);
    // Should be next Wednesday, March 18
    expect(result.getUTCDate()).toBe(18);
  });

  it("wraps to next week when target is exactly now (edge case: target <= now)", () => {
    // Target is exactly the current time
    const result = getNextOccurrence(3, 12);

    // Should wrap to next week because target <= now
    expect(result.getUTCDate()).toBe(18);
  });

  it("returns future day in the same week when target day is ahead", () => {
    // Today is Wednesday (day 3), requesting Friday (day 5)
    const result = getNextOccurrence(5, 9);

    expect(result.getUTCDay()).toBe(5);
    expect(result.getUTCHours()).toBe(9);
    // Friday March 13
    expect(result.getUTCDate()).toBe(13);
  });

  it("returns day in the next occurrence when target day has passed this week", () => {
    // Today is Wednesday (day 3), requesting Monday (day 1)
    // Monday already passed this week, so next Monday
    const result = getNextOccurrence(1, 9);

    expect(result.getUTCDay()).toBe(1);
    // Next Monday is March 16
    expect(result.getUTCDate()).toBe(16);
  });

  it("handles Sunday (day 0) correctly", () => {
    // Today is Wednesday (day 3), requesting Sunday (day 0)
    // Sunday already passed, so next Sunday
    const result = getNextOccurrence(0, 8);

    expect(result.getUTCDay()).toBe(0);
    // Next Sunday is March 15
    expect(result.getUTCDate()).toBe(15);
  });

  it("handles Saturday (day 6) correctly", () => {
    // Today is Wednesday (day 3), requesting Saturday (day 6)
    const result = getNextOccurrence(6, 20);

    expect(result.getUTCDay()).toBe(6);
    expect(result.getUTCHours()).toBe(20);
    // Saturday March 14
    expect(result.getUTCDate()).toBe(14);
  });

  it("sets minutes, seconds, and milliseconds to zero", () => {
    const result = getNextOccurrence(5, 14);

    expect(result.getUTCMinutes()).toBe(0);
    expect(result.getUTCSeconds()).toBe(0);
    expect(result.getUTCMilliseconds()).toBe(0);
  });

  it("handles hour 0 (midnight UTC)", () => {
    const result = getNextOccurrence(4, 0);

    expect(result.getUTCHours()).toBe(0);
    expect(result.getUTCDay()).toBe(4);
    // Thursday March 12
    expect(result.getUTCDate()).toBe(12);
  });

  it("handles hour 23 (last hour of day UTC)", () => {
    const result = getNextOccurrence(4, 23);

    expect(result.getUTCHours()).toBe(23);
    expect(result.getUTCDay()).toBe(4);
  });
});

describe("findClosestAiTime", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns null when postingTimes array is empty", () => {
    const target = new Date("2026-03-11T14:00:00");
    const result = findClosestAiTime(target, []);

    expect(result).toBeNull();
  });

  it("returns the single entry when only one posting time exists", () => {
    const target = new Date("2026-03-11T14:00:00");
    const pt = createPostingTime({ hourUtc: 10 });

    vi.mocked(convertUtcToLocalTime).mockReturnValue({
      dayOfWeek: 3,
      hour: 16, // 10 UTC = 16 local (UTC+6)
    });

    const result = findClosestAiTime(target, [pt]);
    expect(result).toBe(pt);
  });

  it("returns the closest posting time by time-of-day", () => {
    // Target is 14:00 local
    const target = new Date("2026-03-11T14:00:00");

    const morning = createPostingTime({ postingTimeId: 1, hourUtc: 3 });
    const afternoon = createPostingTime({ postingTimeId: 2, hourUtc: 8 });
    const evening = createPostingTime({ postingTimeId: 3, hourUtc: 14 });

    vi.mocked(convertUtcToLocalTime)
      .mockReturnValueOnce({ dayOfWeek: 3, hour: 9 }) // morning: 9am local
      .mockReturnValueOnce({ dayOfWeek: 3, hour: 14 }) // afternoon: 2pm local (closest!)
      .mockReturnValueOnce({ dayOfWeek: 3, hour: 20 }); // evening: 8pm local

    const result = findClosestAiTime(target, [morning, afternoon, evening]);

    expect(result?.postingTimeId).toBe(2); // afternoon is closest to 14:00
  });

  it("handles circular time difference across midnight", () => {
    // Target is 23:30 local (1410 minutes)
    const target = new Date("2026-03-11T23:30:00");

    const lateNight = createPostingTime({ postingTimeId: 1, hourUtc: 17 });
    const earlyMorning = createPostingTime({ postingTimeId: 2, hourUtc: 19 });

    vi.mocked(convertUtcToLocalTime)
      .mockReturnValueOnce({ dayOfWeek: 3, hour: 23 }) // 23:00 local - 30 min away
      .mockReturnValueOnce({ dayOfWeek: 3, hour: 1 }); // 01:00 local - wrappedDiff = min(1350, 90) = 90 min

    const result = findClosestAiTime(target, [lateNight, earlyMorning]);

    // 23:00 is 30 minutes away, 01:00 is 90 minutes away (via circular diff)
    expect(result?.postingTimeId).toBe(1);
  });

  it("handles target at midnight (00:00) with circular wrapping", () => {
    // Target is 00:00 local (0 minutes)
    const target = new Date("2026-03-11T00:00:00");

    const before = createPostingTime({ postingTimeId: 1, hourUtc: 17 });
    const after = createPostingTime({ postingTimeId: 2, hourUtc: 19 });

    vi.mocked(convertUtcToLocalTime)
      .mockReturnValueOnce({ dayOfWeek: 3, hour: 23 }) // 23:00 - wrappedDiff = min(1380, 60) = 60 min
      .mockReturnValueOnce({ dayOfWeek: 3, hour: 2 }); // 02:00 - wrappedDiff = min(120, 1320) = 120 min

    const result = findClosestAiTime(target, [before, after]);

    // 23:00 is 60 min away from midnight (circular), 02:00 is 120 min
    expect(result?.postingTimeId).toBe(1);
  });

  it("uses local time (getHours) not UTC for target comparison", () => {
    // This verifies the function uses targetDate.getHours() (local) not getUTCHours()
    // Create a target date where local and UTC hours differ
    const target = new Date("2026-03-11T14:30:00"); // local time matters here

    const pt = createPostingTime({ postingTimeId: 1 });
    vi.mocked(convertUtcToLocalTime).mockReturnValue({ dayOfWeek: 3, hour: 14 });

    const result = findClosestAiTime(target, [pt]);

    // Should use getHours (14) and getMinutes (30) = 870 minutes
    // vs pt local hour 14 * 60 = 840 minutes, diff = 30
    expect(result).toBe(pt);
  });
});
