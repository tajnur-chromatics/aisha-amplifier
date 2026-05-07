# Profile

User profile management including viewing/editing personal information, changing passwords, toggling two-factor authentication, and account deletion (danger zone).

## Key Files

- `components/profile-container.tsx` — Main profile page layout that composes all profile cards.
- `components/profile-container-skeleton.tsx` — Loading skeleton for the profile page.
- `components/profile-header.tsx` — Displays user avatar, name, email, and role.
- `components/profile-info-card.tsx` — Shows user details (DOB, gender, country, last active).
- `components/edit-profile-modal.tsx` — Modal form for updating name, email, phone, DOB, gender, country, and profile picture.
- `components/password-change-card.tsx` — Form card for changing the user password.
- `components/two-factor-card.tsx` — Toggle card for enabling/disabling 2FA.
- `components/danger-zone-card.tsx` — Card containing destructive actions (delete data, delete account).
- `components/delete-account-dialog.tsx` — Confirmation dialog for account deletion.
- `components/delete-data-dialog.tsx` — Confirmation dialog for user data deletion.
- `hooks/use-user-profile.ts` — Fetches the current user's profile.
- `hooks/use-update-profile.ts` — Mutation hook for updating profile fields.
- `hooks/use-change-password.ts` — Mutation hook for password changes.
- `hooks/use-toggle-2fa.ts` — Mutation hook for toggling two-factor authentication.
- `hooks/use-delete-account.ts` — Mutation hook for account deletion.
- `hooks/use-delete-user-data.ts` — Mutation hook for deleting user data.
- `services/profile.service.ts` — API call for profile updates (`/account/update-profile`).
- `services/user-data-mgt.service.ts` — API call for data/account deletion (`/userDataMgt`).
- `schemas/update-profile.schema.ts` — Zod schema for profile update form validation.
- `types/index.ts` — TypeScript interfaces for `UserProfile`, `PasswordChangeRequest`, `UpdateProfileDto`, and related response types.
- `validation/index.ts` — Additional validation utilities.

## Error Handling

- **API errors** (failed fetches, empty data) are handled inline by `ProfileContent` in `profile-container.tsx` with user-facing alerts.
- **Unexpected runtime errors** are caught by the route-level error boundary at `app/(private)/error.tsx`, which covers all private routes including profile. See Next.js [error handling docs](https://nextjs.org/docs/app/building-your-application/routing/error-handling) for details.

## Usage

The profile page is rendered at the user's profile route and delegates to `ProfileContainer`, which orchestrates all the individual cards and modals.

```tsx
const { data: profile, isLoading } = useUserProfile();
```
