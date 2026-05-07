import { DateFilterOption } from "@/features/engagement-center/types/aisha-comment-types";

/**
 * Format date for input field (YYYY-MM-DD)
 */
export const formatDateForInput = (date: Date): string => {
  return date.toISOString().split("T")[0];
};

/**
 * Get today's date formatted for input (YYYY-MM-DD)
 */
export const getTodayFormatted = (): string => {
  return formatDateForInput(new Date());
};

/**
 * Get date N days ago formatted for input (YYYY-MM-DD)
 */
export const getDateDaysAgo = (days: number): string => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return formatDateForInput(date);
};

// DATETIME HELPERS (for API params)

export const getShortISODateTime = (date: Date): string => {
  return date.toISOString().slice(0, 19);
};

export const getStartOfToday = (): string => {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  return getShortISODateTime(date);
};

export const getCurrentDateTime = (): string => {
  return getShortISODateTime(new Date());
};

export const getStartOfDaysAgo = (days: number): string => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(0, 0, 0, 0);
  return getShortISODateTime(date);
};

export const getDateRangeParams = (
  dateRange: DateFilterOption,
  customStartDate?: string | null,
  customEndDate?: string | null
): { StartDate?: string; EndDate?: string } => {
  switch (dateRange) {
    case "today":
      return {
        StartDate: getStartOfToday(),
        EndDate: getCurrentDateTime(),
      };
    case "last-week":
      return {
        StartDate: getStartOfDaysAgo(7),
        EndDate: getCurrentDateTime(),
      };
    case "last-month":
      return {
        StartDate: getStartOfDaysAgo(30),
        EndDate: getCurrentDateTime(),
      };
    case "custom":
      const startDate = customStartDate
        ? `${customStartDate}T00:00:00`
        : undefined;
      const endDate = customEndDate
        ? `${customEndDate}T23:59:59`
        : getCurrentDateTime();
      return {
        StartDate: startDate,
        EndDate: endDate,
      };
    case "all-time":
    default:
      return {};
  }
};
