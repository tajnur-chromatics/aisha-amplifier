/**
 * Calendar Type Formatting Tests
 *
 * Why this matters:
 * - formatHour is displayed in every time slot of day/week views.
 *   Wrong AM/PM = users schedule at 2 PM thinking it's 2 AM. That's
 *   a post going live while they sleep.
 * - 12:00AM and 12:00PM are the classic edge cases everyone gets wrong.
 */
import { formatHour, formatMinute } from "../index";

describe("formatHour", () => {
  it("formats midnight as 12:00AM", () => {
    expect(formatHour(0)).toBe("12:00AM");
  });

  it("formats noon as 12:00PM", () => {
    expect(formatHour(12)).toBe("12:00PM");
  });

  it("formats morning hours with AM", () => {
    expect(formatHour(1)).toBe("1:00AM");
    expect(formatHour(6)).toBe("6:00AM");
    expect(formatHour(11)).toBe("11:00AM");
  });

  it("formats afternoon/evening hours with PM", () => {
    expect(formatHour(13)).toBe("1:00PM");
    expect(formatHour(18)).toBe("6:00PM");
    expect(formatHour(23)).toBe("11:00PM");
  });
});

describe("formatMinute", () => {
  it("pads single-digit minutes with leading zero", () => {
    expect(formatMinute(0)).toBe(":00");
    expect(formatMinute(5)).toBe(":05");
  });

  it("does not pad double-digit minutes", () => {
    expect(formatMinute(15)).toBe(":15");
    expect(formatMinute(30)).toBe(":30");
    expect(formatMinute(45)).toBe(":45");
  });
});
