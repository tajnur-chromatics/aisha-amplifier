import { FilterState } from "../types/aisha-comment-types";

export const getInitialFilterState = (): FilterState => ({
  platform: null,
  profiles: [],
  sentiment: null,
  status: null,
  contentType: null,
  dateRange: "all-time",
  customDateRange: {
    startDate: null,
    endDate: null,
  },
});
