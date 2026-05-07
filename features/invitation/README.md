# Invitation

User invitation management for both admin and invited users. Admins can view, filter, and cancel pending invitations. Invited users can validate their invitation token and complete registration through an acceptance form.

## Key Files

- `components/admin-invitations-container.tsx` -- Admin container for managing all invitations
- `components/invitations-table.tsx` -- Paginated table of invitations with status and actions
- `components/cancel-invitation-dialog.tsx` -- Confirmation dialog for canceling a pending invitation
- `components/accept-invitation-container.tsx` -- Container for the invitation acceptance flow
- `components/accept-invitation-form.tsx` -- Registration form for accepting an invitation (name, phone, DOB, gender, country, password)
- `components/terms-and-conditions-dialog.tsx` -- Terms and conditions agreement dialog
- `hooks/use-invitations.ts` -- Query hook for fetching paginated invitations list with filtering
- `hooks/use-cancel-invitation.ts` -- Mutation hook for canceling an invitation
- `hooks/use-validate-invitation.ts` -- Query hook for validating an invitation token
- `hooks/use-accept-invitation.ts` -- Mutation hook for accepting an invitation and creating a user account
- `services/invitation.service.ts` -- API service: `getInvitations`, `cancelInvitation`, `validateInvitation`, `acceptInvitation`
- `types/invitation.types.ts` -- Type definitions: `UserInvitation`, `InvitationsParams`, `AcceptInvitationRequest`, `AcceptInvitationResponse`, validation response types
- `validation/accept-invitation.schema.ts` -- Zod schema for accept invitation form validation
- `utils/split-full-name.ts` -- Utility to split a full name into first and last name

## Usage

The admin invitations table is rendered in the admin dashboard. The accept invitation flow is rendered at a public route where invited users land via their invitation link, validate the token, and complete registration.
