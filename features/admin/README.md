# Admin

Legacy admin dashboard data hook that fetches high-level platform summary statistics.

## Key Files

- `hooks/use-admin-dashboard.ts` -- TanStack Query hook (`useAdminDashboard`) that fetches `AdminDashboardSummary` from `/AdminDashboard/GetAdminDashboardSummary`. Returns total users, posts generated, posts published, and connected account counts for Facebook, Instagram, and TikTok.

## Usage

```tsx
const { data, isLoading, error } = useAdminDashboard();
```

Used by the admin overview page to display top-level platform metrics. For the newer, more detailed admin analytics, see `features/admin-dashboard-new`.
