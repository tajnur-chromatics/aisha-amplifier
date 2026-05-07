# Frontend SRS: AI Persona Video Platform (MVP)

This document describes the screens, user interactions, forms, and API contracts that the frontend (Next.js) is responsible for, feature by feature.

---

## 1. Authentication & User Management

### 1.1 Register

- **Screen:** `/register`
- **User sees:** Form with name, email, password, accept terms.
- **User does:** Fill form, submit.
- **API:**
  - `POST /api/v1/auth/register`
  - Body: `{ name, email, password, accept_terms }`
  - Success: Show “check your email” message.
  - Errors: Show inline (e.g., email exists, bad password).
- **Validation:** All fields required, password rules, email format.

---

### 1.2 Login

- **Screen:** `/login`
- **User sees:** Email, password, “forgot password?” link.
- **User does:** Fill form, submit.
- **API:**
  - `POST /api/v1/auth/login`
  - Body: `{ email, password }`
  - Response: `{ access_token, user, two_step_required }`
- **If 2FA:** Redirect to `/2fa`
- **Errors:** Show invalid login, lockout after X attempts.

---

### 1.3 Two Step Verification (2FA)

- **Screen:** `/2fa`
- **User sees:** Input for code sent by email.
- **User does:** Enter code, submit. Option to resend code.
- **API:**
  - `POST /api/v1/auth/verify-2fa`
  - Body: `{ email, code }`
  - Response: `{ message, access_token }`
- **Success:** Go to dashboard.
- **Errors:** Show invalid/expired code, allow resend.

---

### 1.4 Forgot/Reset Password

- **Screens:** `/forgot-password`, `/reset-password`
- **User does:**
  - Enter email to request reset link.
  - Enter new password (via emailed link).
- **APIs:**
  - `POST /api/v1/auth/forgot-password`
  - Body: `{ email }`
  - `POST /api/v1/auth/reset-password`
  - Body: `{ token, email, new_password }`
- **Success:** Show confirmation, redirect to login.
- **Errors:** Show not found, expired token, password rules.

---

### 1.5 Profile

- **Screen:** `/settings`
- **User sees:** Name, email, change password, notification prefs.
- **User does:** Edit and save.
- **API:**
  - `GET /api/v1/user/profile`
  - `PUT /api/v1/user/profile`
  - Body: `{ name, email }`
  - `PUT /api/v1/user/password`
  - Body: `{ current_password, new_password }`
- **Validation:** Email format, password rules.

---

## 2. Persona Management

### 2.1 List Personas

- **Screen:** `/personas`
- **User sees:** List/gallery of personas (avatar, name, actions).
- **User does:** Add, edit, delete persona.
- **API:**
  - `GET /api/v1/persona`
  - Response: `[ { persona_id, name, image_url, voice_url } ]`

---

### 2.2 Add/Edit Persona

- **Screen:** `/personas/new`, `/personas/[id]/edit`
- **User sees:** Step form:
  1. Upload image(s)
  2. Upload or record audio
  3. Enter name, description, category
  4. Review & save
- **User does:** Upload files (drag-drop, preview), fill details.
- **APIs:**
  - `POST /api/v1/persona/image` (multipart)
  - `POST /api/v1/persona/voice` (multipart)
  - `POST /api/v1/persona` (create) or `PUT /api/v1/persona` (edit)
- **Validation:** Required fields, correct file types, feedback on upload progress/errors.

---

## 3. Script Management

### 3.1 List Scripts

- **Screen:** `/scripts`
- **User sees:** List of scripts (title, created_at, actions).
- **User does:** Create, edit, delete scripts.
- **API:**
  - `GET /api/v1/script`
  - Response: `[ { script_id, title, content, created_at } ]`

---

### 3.2 Add/Edit Script

- **Screen:** `/scripts/new`, `/scripts/[id]/edit`
- **User sees:**
  - Input for title, content.
  - “Generate with AI” option (topic, tone, length).
- **User does:** Write or generate script, save.
- **APIs:**
  - `POST /api/v1/script` (manual)
  - `POST /api/v1/script/generate` (AI generation)
- **Validation:** Required fields, length limits.

---

## 4. Video Job Management

### 4.1 Create Video

- **Screen:** `/videos/new`
- **User sees:** Form:
  - Select persona (dropdown/gallery)
  - Select script (dropdown/list)
  - Video settings (aspect, background, voice speed)
- **User does:** Fill/select, submit.
- **API:**
  - `POST /api/v1/job/video`
  - Body: `{ persona_id, script_id, video_settings }`
- **Feedback:** Show job is queued, progress indicator.

---

### 4.2 Video Jobs List

- **Screen:** `/videos`
- **User sees:** List of jobs (status, created_at, preview/download/publish).
- **User does:** View, download, publish video.
- **API:**
  - `GET /api/v1/job/video`
  - Response: `[ { job_id, status, created_at, video_url } ]`

---

### 4.3 Video Job Details

- **Screen:** `/videos/[job_id]`
- **User sees:** Video player, job status, error if failed.
- **User does:** Download, publish to Instagram.
- **API:**
  - `GET /api/v1/job/video/{job_id}`

---

## 5. Social Media Integration

### 5.1 Connect Social Account

- **Screen:** `/settings/social`
- **User sees:** List of connectable accounts (Instagram), connect/disconnect button.
- **User does:** Click to connect (OAuth popup/redirect).
- **API:**
  - `GET /api/v1/social/instagram/connect` (redirect)
  - `GET /api/v1/social/accounts` (list)

---

### 5.2 Publish Video

- **User does:** On video job page, click “Publish to Instagram”, enters caption.
- **API:**
  - `POST /api/v1/social/instagram/publish`
  - Body: `{ job_id, caption }`
- **Feedback:** Show publish in progress, status update, errors if any.

---

## 6. Notifications

### 6.1 In-App Notifications

- **Visible:** Notification bell in header, badge for unread.
- **List:** Dropdown/panel with notifications (job complete, publish, errors).
- **API:**
  - `GET /api/v1/notification`
  - Mark as read: `POST /api/v1/notification/{id}/read`

---

## 7. Support & Help

- **Screen:** `/contact`
- **User sees:** Contact/support form (name, email, message).
- **User does:** Submit.
- **API:**
  - `POST /api/v1/contact`
  - Body: `{ name, email, message }`
- **Feedback:** Show success, handle errors.

---

## 8. Common

- **Auth token:** Stored in httpOnly cookies or secure storage. Added to all API requests.
- **Global error handling:** Display API errors in a user-friendly way.
- **Loading states:** All forms and API-bound actions show spinners/loaders.
- **Responsive:** All screens must be mobile-friendly.
- **Accessibility:** Use semantic HTML, ARIA attributes where needed.

---

_This document is a blueprint for the frontend MVP implementation. For each endpoint, handle the UI, validation, and API contract as described. For any backend/API changes, update this SRS accordingly._
