# Calendar

Shared calendar utilities for the post scheduling calendar. Provides navigation state management, post grouping by date/hour/minute, and date helper functions. Supports day, week, and month views.

## Key Files

- `hooks/use-calendar-navigation.ts` -- Manages calendar navigation state (current date, view mode, week/month labels, go to today/previous/next)
- `hooks/use-grouped-posts.ts` -- Groups `BentoScheduler` posts by date key and hour (or minute for day view). Includes `useWeekGroupedPosts`, `useMonthGroupedPosts`, `useDayGroupedPosts`, and utility functions like `getPostsForSlot` and `countPostsForDate`
- `types/index.ts` -- Type definitions for `CalendarView`, `GroupedPosts`, `DayGroupedPosts`, `CalendarNavigation`, and component prop interfaces. Also exports platform color constants and hour/minute formatting helpers
- `utils/calendar-helpers.ts` -- Pure date utility functions using `date-fns`: week/month/day bounds, period navigation, grid generation for month view, date formatting, and time slot calculations

## Usage

Used by the calendar page components to manage view state and organize scheduled posts into a time-based grid. The `useCalendarNavigation` hook drives the header controls, while `useGroupedPosts` variants prepare post data for rendering in the appropriate time slots.

```tsx
const nav = useCalendarNavigation(new Date(), "week");
const grouped = useWeekGroupedPosts(schedules, nav.currentDate);
const posts = getPostsForSlot(grouped, someDate, 9); // posts at 9 AM
```
