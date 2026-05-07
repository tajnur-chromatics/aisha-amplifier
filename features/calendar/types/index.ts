import type { AishaScheduler } from "@/features/aisha-scheduler/types";

// Week configuration - array order determines week start (first element = first day)
// ISO 8601: Monday first. Change to ["Sun", "Mon", ...] for US-style Sunday start
export const WEEK_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

// Derive weekStartsOn from WEEK_DAYS array (Mon=1, Sun=0, etc.)
const DAY_TO_NUMBER = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 } as const;
export const WEEK_STARTS_ON = DAY_TO_NUMBER[WEEK_DAYS[0]] as 0 | 1 | 2 | 3 | 4 | 5 | 6;

// Min height for empty calendar cells/slots (cells with posts use their full height constants)
export const EMPTY_SLOT_MIN_HEIGHT = 80;

// Calendar view modes
export type CalendarView = "day" | "week" | "month";

// Grouped posts by date and hour
// { "2025-11-28": { 9: [post1, post2], 11: [post3] } }
export type GroupedPosts = Record<string, Record<number, AishaScheduler[]>>;

// Calendar navigation state
export interface CalendarNavigation {
  currentDate: Date;
  view: CalendarView;
  weekDays: Date[]; // Array of 7 dates for week view
  monthLabel: string; // "Nov 2025"
  weekRange: string; // "Nov 20 - Nov 26"
  daysInMonth: Date[]; // All days in current month for month view

  // Navigation actions
  goToToday: () => void;
  goToPrevious: () => void;
  goToNext: () => void;
  setView: (view: CalendarView) => void;
  setDate: (date: Date) => void;
}

// Calendar header props
export interface CalendarHeaderProps {
  currentDate: Date;
  view: CalendarView;
  monthLabel: string;
  weekRange: string;
  onPrevious: () => void;
  onNext: () => void;
  onViewChange: (view: CalendarView) => void;
  onToday: () => void;
  onDateSelect: (date: Date) => void;
  onCreatePost: () => void;
}

// Hour slot props
export interface CalendarHourSlotProps {
  date: Date;
  hour: number;
  posts: AishaScheduler[];
  isOver?: boolean;
  activePostId: number | null;
  onPostClick: (post: AishaScheduler) => void;
  onSlotClick: (date: Date, hour: number) => void;
}

// Post card props for calendar context
export interface CalendarPostCardProps {
  post: AishaScheduler;
  isActive: boolean;
  isDragging?: boolean;
  onClick: () => void;
}

// Day column props
export interface CalendarDayColumnProps {
  date: Date;
  posts: Record<number, AishaScheduler[]>; // Posts grouped by hour
  activePostId: number | null;
  onPostClick: (post: AishaScheduler) => void;
  onSlotClick: (date: Date, hour: number) => void;
}

// Week view props
export interface CalendarWeekViewProps {
  weekDays: Date[];
  groupedPosts: GroupedPosts;
  onPostClick: (post: AishaScheduler) => void;
  onSlotClick: (date: Date, hour: number) => void;
  onPostReschedule: (postId: number, newDate: Date, newHour: number) => void;
}

// Time column props
export interface CalendarTimeColumnProps {
  hours: number[]; // Array of hours to display (0-23)
}

// Platform colors for visual distinction
export const PLATFORM_COLORS = {
  instagram: {
    bg: "bg-pink-50 dark:bg-pink-950/30",
    border: "border-pink-200 dark:border-pink-800",
    accent: "bg-pink-500",
  },
  facebook: {
    bg: "bg-blue-50 dark:bg-blue-950/30",
    border: "border-blue-200 dark:border-blue-800",
    accent: "bg-blue-600",
  },
  tiktok: {
    bg: "bg-slate-50 dark:bg-slate-900/30",
    border: "border-slate-200 dark:border-slate-700",
    accent: "bg-black dark:bg-cyan-400",
  },
} as const;

// Hours to display in the calendar (24h)
export const CALENDAR_HOURS = Array.from({ length: 24 }, (_, i) => i);

// Day view minute interval configuration
export const DAY_VIEW_MINUTE_INTERVAL = 10 as const;

// Generate minute columns based on interval
export const DAY_VIEW_MINUTE_COLUMNS = Array.from(
  { length: 60 / DAY_VIEW_MINUTE_INTERVAL },
  (_, i) => i * DAY_VIEW_MINUTE_INTERVAL,
);

// Day view grouped posts type - includes minute granularity
// { "2025-12-07": { 9: { 0: [post1], 15: [], 30: [post2], 45: [] } } }
export type DayGroupedPosts = Record<string, Record<number, Record<number, AishaScheduler[]>>>;

// Format hour for display
export function formatHour(hour: number): string {
  if (hour === 0) return "12:00AM";
  if (hour === 12) return "12:00PM";
  if (hour < 12) return `${hour}:00AM`;
  return `${hour - 12}:00PM`;
}

// Format minute for display (e.g., ":00", ":15", ":30", ":45")
export function formatMinute(minute: number): string {
  return `:${minute.toString().padStart(2, "0")}`;
}
