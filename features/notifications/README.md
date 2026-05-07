# Notifications

In-app notification system with support for paginated loading, infinite scroll, mark as read, clear, and delete operations. Notifications are displayed in both a dialog and a slide-out sheet format.

## Key Files

- `components/notification-dialog.tsx` -- Modal dialog displaying notification details with a context-aware navigate button
- `components/notification-sheet.tsx` -- Slide-out sheet for notifications (triggered from the header bell icon)
- `hooks/use-notifications.ts` -- Query hooks: `useNotifications` (paginated), `useNotificationById` (single), and `useInfiniteNotifications` (infinite scroll with `useInfiniteQuery`)
- `hooks/use-clear-notification.ts` -- Mutation hooks: `useClearNotification` (mark single as read), `useClearAllNotifications` (mark all as read), `useDeleteNotification` (delete single), `useDeleteAllNotifications` (delete all)
- `types/notification-types.ts` -- Type definitions: `Notification`, `NotificationMetaData`, `NotificationParams`, `PaginationMetadata`, `NotificationsResponse`
- `utils/get-notification-route.ts` -- Route builder: maps `ActivityType` + metadata to destination URL and button label
- `utils/meta-parser.ts` -- Parses the JSON `metaData` string into `NotificationMetaData`

## Navigation Routing

When a user clicks a notification, a dialog opens showing details. The dialog footer displays a navigate button whose label and destination are determined by `getNotificationRoute()`:

1. **ActivityType-based routing** (primary) -- uses the `ActivityType` field from parsed metadata to determine the correct page and deep-link parameters
2. **Metadata-field fallback** -- for older notifications without `ActivityType`, falls back to checking `BentoSchedulerId`, `BentoCommentId`, or `BentoAIContentId`

Routes require `BrandId` from metadata for brand-scoped pages. `ConnectionIssue` navigates to `/settings` (account-level, no brand context needed).

## Usage

The notification bell (`components/layout/private/header/notification-bell.tsx`) mounts the popover, sheet, and dialog. It passes an `onNavigate` callback to the dialog so all notification UI (popover, sheet, dialog) closes when the user navigates to the target page.
