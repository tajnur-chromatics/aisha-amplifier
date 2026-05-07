/**
 * Calendar Helper Tests
 *
 * Why this matters:
 * - getCalendarGridDays generates the month view grid. If it returns wrong
 *   padding days or wrong isCurrentMonth flags, posts show on wrong dates.
 * - getWeekBounds/getMonthBounds define the date range for API data fetching.
 *   Wrong bounds = missing posts or posts from wrong time periods.
 * - getPreviousPeriod/getNextPeriod drive navigation. Wrong math = users
 *   skip a day or jump two months instead of one.
 * - getMinuteSlot rounds to the nearest interval for day view. Wrong rounding =
 *   posts render in the wrong time slot.
 * - isPastSlot prevents drag-drop rescheduling to past times. If broken,
 *   users can schedule content in the past.
 */
import {
  createDateWithHour,
  createDateWithHourAndMinute,
  formatDateKey,
  formatDayHeader,
  getCalendarGridDays,
  getDayBounds,
  getMinuteSlot,
  getMonthBounds,
  getMonthDays,
  getMonthLabel,
  getNextPeriod,
  getPreviousPeriod,
  getWeekBounds,
  getWeekDays,
  getWeekRangeLabel,
  isCurrentWeek,
  isDateInWeek,
  isPastSlot,
} from "../calendar-helpers";

describe("getWeekDays", () => {
  it("returns exactly 7 days", () => {
    const days = getWeekDays(new Date("2026-03-10")); // Tuesday
    expect(days).toHaveLength(7);
  });

  it("starts on Monday (ISO week)", () => {
    const days = getWeekDays(new Date("2026-03-12")); // Thursday
    // First day should be Monday March 9
    expect(days[0].getDay()).toBe(1); // Monday
  });
});

describe("getMonthDays", () => {
  it("returns correct number of days for each month length", () => {
    // February 2026 (non-leap year)
    const febDays = getMonthDays(new Date("2026-02-15"));
    expect(febDays).toHaveLength(28);

    // March 2026 (31 days)
    const marDays = getMonthDays(new Date("2026-03-15"));
    expect(marDays).toHaveLength(31);

    // April 2026 (30 days)
    const aprDays = getMonthDays(new Date("2026-04-15"));
    expect(aprDays).toHaveLength(30);
  });

  it("returns February 29 in leap years", () => {
    const febDays = getMonthDays(new Date("2028-02-15"));
    expect(febDays).toHaveLength(29);
  });
});

describe("getWeekRangeLabel", () => {
  it("shows single month when week is within one month", () => {
    // Week of March 9-15, 2026 (Mon-Sun)
    const label = getWeekRangeLabel(new Date("2026-03-10"));
    expect(label).toBe("Mar 9 - 15");
  });

  it("shows both months when week spans two months", () => {
    // Week containing March 30 spans Mar 30 - Apr 5
    const label = getWeekRangeLabel(new Date("2026-03-31"));
    expect(label).toBe("Mar 30 - Apr 5");
  });
});

describe("getMonthLabel", () => {
  it("formats as abbreviated month and year", () => {
    expect(getMonthLabel(new Date("2026-03-15"))).toBe("Mar 2026");
    expect(getMonthLabel(new Date("2026-12-01"))).toBe("Dec 2026");
  });
});

describe("getPreviousPeriod / getNextPeriod", () => {
  const baseDate = new Date("2026-03-15");

  it("navigates day by day in day view", () => {
    const prev = getPreviousPeriod(baseDate, "day");
    const next = getNextPeriod(baseDate, "day");
    expect(prev.getDate()).toBe(14);
    expect(next.getDate()).toBe(16);
  });

  it("navigates week by week in week view", () => {
    const prev = getPreviousPeriod(baseDate, "week");
    const next = getNextPeriod(baseDate, "week");
    expect(prev.getDate()).toBe(8);
    expect(next.getDate()).toBe(22);
  });

  it("navigates month by month in month view", () => {
    const prev = getPreviousPeriod(baseDate, "month");
    const next = getNextPeriod(baseDate, "month");
    expect(prev.getMonth()).toBe(1); // February
    expect(next.getMonth()).toBe(3); // April
  });

  it("returns same date for unknown view", () => {
    const result = getPreviousPeriod(baseDate, "unknown" as never);
    expect(result.getTime()).toBe(baseDate.getTime());
  });
});

describe("getWeekBounds", () => {
  it("returns Monday start and Sunday end", () => {
    const { start, end } = getWeekBounds(new Date("2026-03-12")); // Thursday
    expect(start.getDay()).toBe(1); // Monday
    expect(end.getDay()).toBe(0); // Sunday
  });

  it("start is before or equal to the input date", () => {
    const date = new Date("2026-03-12");
    const { start } = getWeekBounds(date);
    expect(start <= date).toBe(true);
  });
});

describe("getMonthBounds", () => {
  it("extends to full weeks for calendar grid padding", () => {
    // March 2026 starts on Sunday - so grid start should be Monday Feb 23
    const { start, end } = getMonthBounds(new Date("2026-03-15"));
    // Start should be a Monday
    expect(start.getDay()).toBe(1);
    // End should be a Sunday
    expect(end.getDay()).toBe(0);
    // Start should be before March 1
    expect(start <= new Date("2026-03-01")).toBe(true);
    // End should be after March 31
    expect(end >= new Date("2026-03-31")).toBe(true);
  });
});

describe("isDateInWeek", () => {
  it("returns true for a date within the week", () => {
    const weekDate = new Date("2026-03-10"); // Tuesday
    const testDate = new Date("2026-03-12"); // Thursday same week
    expect(isDateInWeek(testDate, weekDate)).toBe(true);
  });

  it("returns false for a date in a different week", () => {
    const weekDate = new Date("2026-03-10"); // Week of March 9-15
    const testDate = new Date("2026-03-16"); // Monday next week
    expect(isDateInWeek(testDate, weekDate)).toBe(false);
  });
});

describe("formatDayHeader", () => {
  it("returns day abbreviation and date number", () => {
    const result = formatDayHeader(new Date("2026-03-10")); // Tuesday
    expect(result.day).toBe("Tue");
    expect(result.date).toBe("10");
  });
});

describe("createDateWithHour", () => {
  it("sets hour and zeroes minutes/seconds", () => {
    const base = new Date("2026-03-10T15:45:30");
    const result = createDateWithHour(base, 9);
    expect(result.getHours()).toBe(9);
    expect(result.getMinutes()).toBe(0);
    expect(result.getSeconds()).toBe(0);
  });
});

describe("createDateWithHourAndMinute", () => {
  it("sets hour and minute, zeroes seconds", () => {
    const base = new Date("2026-03-10T15:45:30");
    const result = createDateWithHourAndMinute(base, 14, 30);
    expect(result.getHours()).toBe(14);
    expect(result.getMinutes()).toBe(30);
    expect(result.getSeconds()).toBe(0);
  });
});

describe("formatDateKey", () => {
  it("returns YYYY-MM-DD format", () => {
    expect(formatDateKey(new Date("2026-03-08"))).toBe("2026-03-08");
  });
});

describe("getCalendarGridDays", () => {
  it("returns days in multiples of 7 (full weeks)", () => {
    const grid = getCalendarGridDays(new Date("2026-03-15"));
    expect(grid.length % 7).toBe(0);
  });

  it("marks current month days correctly", () => {
    const grid = getCalendarGridDays(new Date("2026-03-15"));
    const marchDays = grid.filter((d) => d.isCurrentMonth);
    expect(marchDays).toHaveLength(31);
  });

  it("includes padding days from adjacent months", () => {
    const grid = getCalendarGridDays(new Date("2026-03-15"));
    const paddingDays = grid.filter((d) => !d.isCurrentMonth);
    expect(paddingDays.length).toBeGreaterThan(0);
  });

  it("grid always starts on Monday and ends on Sunday", () => {
    const grid = getCalendarGridDays(new Date("2026-06-15"));
    expect(grid[0].date.getDay()).toBe(1); // Monday
    expect(grid[grid.length - 1].date.getDay()).toBe(0); // Sunday
  });
});

describe("getDayBounds", () => {
  it("returns start of day (00:00:00) and end of day (23:59:59)", () => {
    const { start, end } = getDayBounds(new Date("2026-03-10T15:30:00"));
    expect(start.getHours()).toBe(0);
    expect(start.getMinutes()).toBe(0);
    expect(end.getHours()).toBe(23);
    expect(end.getMinutes()).toBe(59);
  });
});

describe("getMinuteSlot", () => {
  it("rounds down to nearest interval (default 10 min)", () => {
    expect(getMinuteSlot(0)).toBe(0);
    expect(getMinuteSlot(7)).toBe(0);
    expect(getMinuteSlot(10)).toBe(10);
    expect(getMinuteSlot(23)).toBe(20);
    expect(getMinuteSlot(47)).toBe(40);
    expect(getMinuteSlot(59)).toBe(50);
  });

  it("works with custom intervals", () => {
    expect(getMinuteSlot(7, 15)).toBe(0);
    expect(getMinuteSlot(23, 15)).toBe(15);
    expect(getMinuteSlot(47, 15)).toBe(45);
    expect(getMinuteSlot(31, 30)).toBe(30);
  });
});

describe("isPastSlot", () => {
  it("returns true for past dates", () => {
    const pastDate = new Date("2020-01-01");
    expect(isPastSlot(pastDate, 10)).toBe(true);
  });

  it("returns false for far future dates", () => {
    const futureDate = new Date("2099-12-31");
    expect(isPastSlot(futureDate, 10)).toBe(false);
  });
});

describe("isCurrentWeek", () => {
  it("returns true for today", () => {
    expect(isCurrentWeek(new Date())).toBe(true);
  });

  it("returns false for a date months ago", () => {
    const oldDate = new Date("2020-01-01");
    expect(isCurrentWeek(oldDate)).toBe(false);
  });
});
