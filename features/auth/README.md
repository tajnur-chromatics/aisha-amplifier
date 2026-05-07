# Auth

Authentication flows for the application. Each sub-feature follows a consistent structure with its own form component, hook, types, and Zod validation schema.

## Key Files

### `login/`

- `components/login-form.tsx` -- Email/password login form
- `hooks/use-login.ts` -- Login mutation hook
- `hooks/use-signup-system.ts` -- Hook to check signup system availability

### `signup/`

- `components/signup-form.tsx` -- New user registration form
- `hooks/use-signup.ts` -- Signup mutation hook

### `verify-otp/`

- `components/verify-otp-form.tsx` -- OTP code input form
- `hooks/use-verify-otp.ts` -- OTP verification mutation hook

### `verify-email/`

- `components/verify-email-card.tsx` -- Email verification status card
- `hooks/use-verify-email.ts` -- Email verification hook

### `forgot-password/`

- `components/forgot-password-form.tsx` -- Request password reset form
- `hooks/use-forgot-password.ts` -- Forgot password mutation hook

### `reset-password/`

- `components/reset-password-form.tsx` -- Set new password form
- `hooks/use-reset-password.ts` -- Reset password mutation hook

Each sub-feature also includes `types/index.ts` for request/response types and `validation/index.ts` for Zod schemas (except `verify-email` which has no validation).

## Usage

Each form component is rendered by its corresponding route page under `app/(auth)/`. The hooks handle API calls and redirect on success (e.g., login redirects to dashboard, signup redirects to OTP verification).
