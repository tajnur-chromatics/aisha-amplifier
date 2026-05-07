# Contact

Handles both the public-facing contact form and the admin contact management interface. Public users submit contact messages; admins can view, filter, delete contacts and send platform invitations.

## Key Files

- `components/contact-form.tsx` -- Public contact form (name, email, phone, message)
- `components/contact-hero-section.tsx` -- Hero section for the public contact page
- `components/contact-info-section.tsx` -- Contact information display section
- `components/admin-contacts-container.tsx` -- Admin container for managing contact submissions
- `components/contacts-table.tsx` -- Paginated table displaying contact messages
- `components/contact-details-dialog.tsx` -- Dialog showing full contact message details
- `components/delete-contact-dialog.tsx` -- Confirmation dialog for deleting a contact
- `components/send-invite-dialog.tsx` -- Dialog to send a platform invitation to a contact
- `hooks/use-submit-contact.ts` -- Mutation hook for submitting public contact form
- `hooks/use-contacts.ts` -- Query hook for fetching paginated admin contacts list
- `hooks/use-contact.ts` -- Query hook for fetching a single contact by ID
- `hooks/use-delete-contact.ts` -- Mutation hook for deleting a contact
- `hooks/use-send-invite.ts` -- Mutation hook for sending an invitation email
- `services/contact.service.ts` -- Public API: `submitContactMessage`
- `services/admin-contact.service.ts` -- Admin API: `getContacts`, `getContactById`, `deleteContact`, `sendInvite`
- `types/contact.types.ts` -- Public contact form types
- `types/admin-contact.types.ts` -- Admin contact and pagination types
- `utils/email-submission-tracker.ts` -- Tracks email submissions to prevent duplicate sends

## Usage

The public contact form is rendered on the `/contact` page. The admin contacts interface is available in the admin dashboard, providing CRUD operations and the ability to convert contacts into platform invitations.
