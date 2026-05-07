# Aisha Amplifier - Comprehensive UI-Driven User Guide

**Last Updated:** April 14, 2026  
**Version:** 2.0.0

This document provides a **complete, step-by-step walkthrough** of every screen and interaction in the Aisha Amplifier platform. It is written for users, support teams, and anyone who needs to understand exactly how the application works from a user's perspective.

All features documented here are **currently implemented and accessible through the UI**.

---

## Table of Contents

- [1. Authentication & Entry](#1-authentication--entry)
- [2. Onboarding Flow (9-Step Wizard)](#2-onboarding-flow-9-step-wizard)
- [3. Organization Dashboard (No Brand Selected)](#3-organization-dashboard-no-brand-selected)
- [4. Brand Dashboard (Brand Selected)](#4-brand-dashboard-brand-selected)
- [5. Organization-Level Features](#5-organization-level-features)
- [6. AI Assisted Drafts](#6-ai-assisted-drafts-ai-assisted-drafts)
- [7. Scheduled Posts](#7-scheduled-posts-scheduled-posts)
- [8. Admin Features](#8-admin-features)
- [9. Public Pages](#9-public-pages)
- [10. Shared Features](#10-shared-features)
- [Quick Reference: Common User Flows](#quick-reference-common-user-flows)
- [Support Playbook](#support-playbook)

---

## 1. Authentication & Entry

### 1.1 Landing Page (`/`)

**Entry Points:**
- Direct navigation to app URL
- Public access (no authentication required)

**UI Elements:**
- **Hero Section**: Value proposition headline, subtext, email input field, "Get started for free" button
- **Feature Showcase**: Carousel/grid highlighting AI co-pilot, performance insights, brand DNA
- **Navigation Bar**: Logo, login button, sign up button
- **Footer**: Links to Privacy Policy, Terms of Service, Contact Support, FAQ

**Actions & Behaviors:**
- Enter email in hero section → Click "Get started for free" → Email recorded for outreach (guest status)
- Click "Login" → Navigate to `/login`
- Click "Sign Up" → Navigate to `/signup`
- Click footer links → Navigate to respective public pages

**States:**
- Default: Full landing page with all sections visible
- Email submitted: Success confirmation message displayed

---

### 1.2 Sign Up (`/signup`)

**Entry Points:**
- Landing page → Click "Sign Up"
- Direct navigation to `/signup`

**UI Elements:**
- **Form Fields**: Name, Email, Password (with visibility toggle), Confirm password
- **Terms Checkbox**: "I agree to the Terms of Service and Privacy Policy"
- **Buttons**: "Create Account" (primary, disabled until form valid), Link: "Already have an account? Login"
- **Validation Messages**: Displayed inline below each field

**Actions & Behaviors:**
- Fill in all fields → Meet password requirements → Check terms → Click "Create Account" → Account created → Redirect to `/verify-email`
- Password must meet strength requirements (min 8 characters, uppercase, lowercase, number, special character)
- Click "Login" link → Navigate to `/login`

**States:**
- **Loading**: Spinner on "Create Account" button during submission
- **Success**: Redirect to email verification page
- **Error**: "Email already exists", "Password too weak"
- **Validation**: Real-time validation on blur for each field

---

### 1.3 Email Verification (`/verify-email`)

**Entry Points:**
- After successful sign up
- Click verification link in email (auto-redirects here)

**UI Elements:**
- **Message**: "Please verify your email address"
- **Instruction Text**: "We've sent a verification link to your email"
- **Buttons**: "Resend verification email" (secondary), Link: "Back to login"

**Actions & Behaviors:**
- Click verification link in email → Email verified → Redirect to onboarding (`/onboarding/welcome`)
- Click "Resend verification email" → New verification email sent → Success message displayed
- Click "Back to login" → Navigate to `/login`

**States:**
- **Pending**: Waiting for user to click email link
- **Success**: Email verified, auto-redirecting
- **Error**: "Verification link expired or invalid"
- **Resend Success**: "Verification email resent"

---

### 1.4 Login (`/login`)

**Entry Points:**
- Landing page → Click "Login"
- Sign up page → Click "Already have an account? Login"
- Direct navigation to `/login`

**UI Elements:**
- **Form Fields**: Email, Password (with visibility toggle)
- **Remember Me Checkbox**: "Remember me"
- **Buttons**: "Login" (primary), Link: "Forgot password?", Link: "Don't have an account? Sign up"
- **Marketing Carousel**: Side panel showcasing platform features (desktop only)

**Actions & Behaviors:**
- Enter credentials → Click "Login" → If 2FA disabled → Redirect to dashboard based on role
- Enter credentials → Click "Login" → If 2FA enabled → Redirect to `/verify-otp`
- Check "Remember me" → Session persists across browser restarts
- Click "Forgot password?" → Navigate to `/forgot-password`
- Click "Sign up" → Navigate to `/signup`

**States:**
- **Loading**: Spinner on "Login" button during authentication
- **Success**: Redirect to dashboard (`/dashboard`) or OTP verification (`/verify-otp`)
- **Error**: "Invalid email or password" displayed above form
- **Validation**: "Email is required", "Password is required" for empty fields
- **Account Locked**: "Too many failed attempts. Please try again later"

---

### 1.5 OTP Verification (2FA) (`/verify-otp`)

**Entry Points:**
- After login when 2FA is enabled
- Direct navigation (if session requires 2FA)

**UI Elements:**
- **Message**: "Enter verification code"
- **Instruction Text**: "We've sent a 6-digit code to your email"
- **OTP Input**: 6-digit code entry
- **Buttons**: "Verify" (primary, disabled until 6 digits entered), "Resend code" (secondary, with countdown timer), Link: "Back to login"

**Actions & Behaviors:**
- Enter 6-digit code → Click "Verify" → Code validated → Redirect to dashboard
- Click "Resend code" → New OTP sent → Timer resets (60 seconds)
- Click "Back to login" → Navigate to `/login`, clear session

**States:**
- **Loading**: Spinner on "Verify" button during validation
- **Success**: Code verified, redirecting to dashboard
- **Error**: "Invalid code" or "Code expired"
- **Resend Cooldown**: "Resend code in 45s" (countdown)

---

### 1.6 Forgot Password (`/forgot-password`)

**Entry Points:**
- Login page → Click "Forgot password?"
- Direct navigation to `/forgot-password`

**UI Elements:**
- **Message**: "Reset your password"
- **Instruction Text**: "Enter your email address and we'll send you a reset link"
- **Form Field**: Email input
- **Buttons**: "Send reset link" (primary), Link: "Back to login"

**Actions & Behaviors:**
- Enter email → Click "Send reset link" → Reset email sent → Success message displayed
- Click "Back to login" → Navigate to `/login`

**States:**
- **Loading**: Spinner on "Send reset link" button
- **Success**: "If an account exists with that email, you'll receive a reset link"
- **Error**: "Failed to send reset link. Please try again"
- **Validation**: "Please enter a valid email address"

---

### 1.7 Password Reset (`/password-reset`)

**Entry Points:**
- Click reset link in email (includes token)
- Direct navigation with valid token

**UI Elements:**
- **Message**: "Create new password"
- **Form Fields**: New password (with strength indicator), Confirm password
- **Buttons**: "Reset password" (primary, disabled until passwords match), Link: "Back to login"

**Actions & Behaviors:**
- Enter new password → Confirm password → Click "Reset password" → Password updated → Redirect to `/login`
- Password must meet strength requirements
- Click "Back to login" → Navigate to `/login`

**States:**
- **Loading**: Spinner on "Reset password" button
- **Success**: "Password reset successful", redirect to login
- **Error**: "Invalid or expired reset link"
- **Validation**: "Passwords do not match", "Password too weak"

---

### 1.8 Accept Invitation (`/accept-invite`)

**Entry Points:**
- Click invitation link in email (includes token)
- Direct navigation with valid token

**UI Elements:**
- **Invitation Details**: Invited by, Organization, Role
- **Form Fields** (for new users): Name, Email (pre-filled, read-only), Password, Confirm password
- **Terms Checkbox**: "I agree to the Terms of Service and Privacy Policy"
- **Buttons**: "Accept & Create Account" (primary), "Accept & Login" (for existing users)

**Actions & Behaviors:**
- **New User**: Fill in name and password → Check terms → Click "Accept & Create Account" → Account created → Auto-login → Redirect to onboarding or dashboard
- **Existing User**: Click "Accept & Login" → Auto-login → Redirect to dashboard
- Invalid/expired token → Error message displayed

**States:**
- **Loading**: Spinner during account creation or login
- **Success**: Account created/invited accepted, redirecting
- **Error**: "Invalid or expired invitation link"
- **Token Expired**: "This invitation has expired. Please request a new one"

---

### 1.9 OAuth Callbacks

#### Facebook OAuth (`/connect-facebook`)

**Entry Points:**
- Onboarding → Platform selection → Click "Connect Facebook"
- Settings → Social connections → Click "Connect Facebook"
- Facebook OAuth redirect (automatic)

**UI Elements:**
- **Loading State**: "Connecting to Facebook..." with spinner
- **Success State**: "Facebook connected successfully" with list of pages
- **Error State**: Error message with retry option

**Actions & Behaviors:**
- OAuth flow completes → Token received → Pages fetched → Redirect to page selection or settings
- Error during OAuth → Error message → Option to retry

#### Instagram OAuth (`/connect-instagram`) & TikTok OAuth (`/connect-tiktok`)

Same flow as Facebook OAuth with platform-specific branding.

---

## 2. Onboarding Flow (9-Step Wizard)

### 2.1 Welcome Step (`/onboarding/welcome`)

**Entry Points:**
- After email verification (first-time users)
- After accepting invitation (if onboarding incomplete)

**UI Elements:**
- **Header**: Onboarding progress indicator (Step 1 of 9)
- **Welcome Message**: "Welcome to Aisha Amplifier"
- **User Type Selection**: Card 1: "I'm a Brand Owner", Card 2: "I work at an Agency"
- **Buttons**: "Continue" (primary, disabled until selection made), Link: "Skip for now"

**Actions & Behaviors:**
- Select user type → Click "Continue" → Navigate to brand creation step
- Click "Skip for now" → Navigate to `/dashboard` (onboarding can be resumed later)

---

### 2.2 Brand Creation (`/onboarding/brand`)

**Entry Points:**
- Welcome step → Click "Continue"

**UI Elements:**
- **Header**: Step 2 of 9
- **Form Fields**: Brand name (required), Website URL (optional), Brand category dropdown, Brand logo upload
- **AI Generation Toggle**: "Use AI to generate brand profile" (enabled by default)
- **Buttons**: "Continue" (primary, disabled until brand name entered), "Back" (secondary)

**Actions & Behaviors:**
- Enter brand name → Optionally enter website → Select category → Upload logo → Click "Continue"
- If website entered and AI toggle on → AI scrapes website → Brand profile generated → Navigate to platform selection
- Click "Back" → Return to welcome step

**States:**
- **Loading**: "Generating brand profile..." spinner (if AI enabled)
- **Validation**: "Brand name is required"

---

### 2.3 Platform Selection (`/onboarding/platform`)

**Entry Points:**
- Brand creation → Click "Continue"

**UI Elements:**
- **Header**: Step 3 of 9
- **Platform Cards**: Facebook, Instagram, TikTok (each with icon, name, "Connect" button)
- **Connection Status**: Badge showing "Connected" or "Not connected"
- **Buttons**: "Continue" (primary, disabled until at least one platform selected), "Back", "Skip for now"

**Actions & Behaviors:**
- Click "Connect [Platform]" → OAuth popup opens → Authorize app → Popup closes → Platform marked as connected
- Select at least one platform → Click "Continue" → Navigate to page selection

---

### 2.4 Page Selection (`/onboarding/page`)

**Entry Points:**
- Platform selection → Click "Continue"

**UI Elements:**
- **Header**: Step 4 of 9
- **Platform Tabs**: Facebook | Instagram | TikTok (only show connected platforms)
- **Page List**: Each page shows page name, profile picture, follower count, "Select" button, multi-select checkboxes
- **Empty State**: "No pages found. Please connect a platform first"
- **Buttons**: "Continue" (primary, disabled until at least one page selected), "Back", "Select All"

**Actions & Behaviors:**
- Select pages by clicking "Select" or checkboxes → Selected pages highlighted → Click "Continue" → Navigate to ownership confirmation

**States:**
- **Loading**: Skeleton loaders for page list
- **Empty**: "No pages available" message with illustration

---

### 2.5 Ownership Confirmation (`/onboarding/ownership`)

**Entry Points:**
- Page selection → Click "Continue"

**UI Elements:**
- **Header**: Step 5 of 9
- **Summary Cards**: Grouped by platform (platform icon, name, list of selected pages, follower counts)
- **Confirmation Checkbox**: "I confirm I own or manage these pages"
- **Buttons**: "Confirm Ownership" (primary, disabled until checkbox checked), "Back"

**Actions & Behaviors:**
- Review selected pages → Check confirmation → Click "Confirm Ownership" → Navigate to content selection

---

### 2.6 Content Selection (`/onboarding/choose-content`)

**Entry Points:**
- Ownership confirmation → Click "Confirm Ownership"

**UI Elements:**
- **Header**: Step 6 of 9
- **Content Type Selection**: Checkboxes for Posts, Images, Reels
- **Training Data Options**: "Use existing successful posts", "Upload training documents", "Provide website URL"
- **Buttons**: "Continue" (primary, disabled until at least one content type selected), "Back", "Skip for now"

**Actions & Behaviors:**
- Select content types → Choose training data source → Upload files or enter URL (optional) → Click "Continue" → Navigate to preferences

**States:**
- **Uploading**: File upload progress bar
- **Processing**: "Analyzing content..." spinner (after upload)

---

### 2.7 Preferences (`/onboarding/preference`)

**Entry Points:**
- Content selection → Click "Continue"

**UI Elements:**
- **Header**: Step 7 of 9
- **Form Fields**: Posting frequency dropdown, Automation level radio buttons (Fully Autonomous, Manual Approval Required, Draft Only), Content tone dropdown, Timezone selector, Max daily posts slider (0-8)
- **Buttons**: "Continue" (primary), "Back" (secondary)

**Actions & Behaviors:**
- Configure preferences → Click "Continue" → Navigate to brand voice

---

### 2.8 Brand Voice (`/onboarding/brand-voice`)

**Entry Points:**
- Preferences → Click "Continue"

**UI Elements:**
- **Header**: Step 8 of 9
- **AI-Generated Persona Card**: Brand voice description, tone keywords, target audience summary, content style guidelines
- **Edit Options**: "Regenerate" button, "Edit manually" link (opens editable fields)
- **Buttons**: "Continue", "Back", "Regenerate" (secondary, with loading state)

**Actions & Behaviors:**
- Review AI-generated persona → Optionally edit or regenerate → Click "Continue" → Navigate to another brand step
- Click "Regenerate" → New persona generated → Review again
- Click "Edit manually" → Fields become editable → Make changes → Click "Save"

**States:**
- **Loading**: "Generating brand voice..." spinner
- **Regenerating**: Spinner on "Regenerate" button

---

### 2.9 Another Brand (`/onboarding/another-brand`)

**Entry Points:**
- Brand voice → Click "Continue"

**UI Elements:**
- **Header**: Step 9 of 9
- **Message**: "Would you like to add another brand?"
- **Options**: Card 1: "Add Another Brand", Card 2: "Go to Dashboard"

**Actions & Behaviors:**
- Click "Add Another Brand" → Navigate to `/new-brand/brand` (new brand flow starts)
- Click "Go to Dashboard" → Navigate to `/dashboard` (onboarding complete)

---

## 3. Organization Dashboard (No Brand Selected)

### 3.1 Main Dashboard (`/dashboard`)

**Entry Points:**
- Login (if no brand selected)
- Sidebar → Click "Dashboard"
- Command palette → Search "Dashboard"

**UI Elements:**
- **Page Header**: "Welcome back, [Name]" with notification bell icon
- **Shuffle Cards** (top section, horizontal scroll):
  - Card 1: "Operations" - Shows automation status, "Pause all Automation" or "Resume all Automation" button
  - Card 2: "Content Queue" - Shows pending drafts count, "Review Queue" button (links to `/ai-assisted-drafts`)
  - Card 3: "Action Required" - Shows critical issues count, "Review Now" button (links to brand list with filter)
- **AI-Driven Brand Activity Section**:
  - Section header: "AI-Driven Brand Activity"
  - "View all brands" link (top right, links to `/brands`)
  - Activity feed: Cards showing recent brand activities (post published, comment flagged, etc.)
  - Activity type filter dropdown
  - Infinite scroll for more activities
- **Empty State**: "No brands yet. Create your first brand to get started" with "Create Brand" button

**Actions & Behaviors:**
- Click "Pause all Automation" → All brand automations paused → Button changes to "Resume"
- Click "Resume all Automation" → All brand automations resumed → Button changes to "Pause"
- Click "Review Queue" → Navigate to `/ai-assisted-drafts`
- Click "Review Now" → Navigate to `/brands` with "Needs attention" filter
- Click "View all brands" → Navigate to `/brands`
- Click activity card → Navigate to relevant brand overview or engagement center
- SignalR updates: Real-time activity feed updates without refresh

**States:**
- **Loading**: Skeleton loaders for shuffle cards and activity feed
- **Empty**: "No brands yet" message with CTA
- **Error**: "Failed to load dashboard. Please refresh"
- **Real-time Updates**: New activities appear with subtle animation

---

## 4. Brand Dashboard (Brand Selected)

When a brand is selected, the sidebar changes to show brand-specific navigation. All routes are prefixed with `/brands/[brandId]`.

### 4.1 Brand Overview (`/brands/[brandId]/overview`)

**Entry Points:**
- Sidebar → Click "Brand Overview"
- Dashboard → Click brand card
- Command palette → Search "Brand Overview"

**UI Elements:**
- **Page Header**: Brand name, logo, platform connection status badges
- **Quick Stats Cards**: Scheduled posts count, Published posts (this month), Engagement rate, Follower growth
- **Content Calendar Preview**: Mini calendar showing upcoming scheduled posts
- **Platform Metrics**: Cards for each connected platform showing posts scheduled, published, engagement metrics
- **Recent Activity Feed**: List of recent brand activities with timestamps

**Actions & Behaviors:**
- Click stat card → Navigate to detailed view (e.g., scheduled posts, content hub)
- Click calendar date → Navigate to calendar with date selected
- Click platform card → Filter content by platform
- Click activity item → Navigate to relevant feature (engagement center, content hub)

**States:**
- **Loading**: Skeleton loaders for all sections
- **Empty**: "No activity yet. Start creating content to see metrics here"
- **Error**: "Failed to load overview. Please refresh"

---

### 4.2 Content Studio (`/brands/[brandId]/content-studio`)

**Entry Points:**
- Sidebar → Click "Content Studio"
- Command palette → Search "Content Studio"

**UI Elements:**
- **Page Header**: "Content Studio" title, "Create Content" button (primary)
- **Filter Bar**: Status filter dropdown, Platform filter dropdown, Date range picker, Search input
- **Content Grid/List**: Each card shows preview, caption (truncated), platform badges, status badge, date, engagement metrics
- **View Toggle**: Grid view | List view
- **Bulk Actions Toolbar** (appears when items selected): Select all checkbox, selected count, Actions (Delete, Reschedule, Publish Now)
- **Empty State**: "No content yet. Create your first post to get started" with "Create Content" button

**Actions & Behaviors:**
- Click "Create Content" → Navigate to `/brands/[brandId]/content-studio/create`
- Click content card → Navigate to edit view or detail view
- Click filters → Content filtered immediately
- Search by caption → Results update in real-time
- Select multiple items → Bulk actions toolbar appears
- Bulk delete/reschedule/publish → Confirmation → Action applied

**States:**
- **Loading**: Skeleton grid cards
- **Empty**: Illustration with CTA button
- **Filtering**: Active filters shown as removable chips

---

#### Create Content (`/brands/[brandId]/content-studio/create`)

**Entry Points:**
- Content Studio → Click "Create Content"
- Calendar → Click empty date slot

**UI Elements:**
- **Page Header**: "Create Content" title, "Save as Draft" button, "Schedule" button
- **Form Sections**: Platform selection (checkboxes), Content type (radio buttons), Media upload (drag-drop), Caption editor (with hashtag suggestions, emoji picker), Scheduling options (Publish now/Schedule for later), Preview panel

**Actions & Behaviors:**
- Select platforms → Upload media → Write caption → Select schedule option → Click "Schedule" or "Publish now" or "Save as Draft"
- Click hashtag suggestion → Inserted into caption
- Click platform preview → Toggle between platform previews

**States:**
- **Loading**: Spinner during save/publish
- **Validation Error**: "Caption required", "Media required for Instagram", etc.
- **Success**: "Content published" or "Content scheduled" toast notification
- **Unsaved Changes**: Warning dialog if navigating away with unsaved work

---

#### Edit Content (`/brands/[brandId]/content-studio/edit`)

**Entry Points:**
- Content Studio → Click content card → Click "Edit"
- Calendar → Click scheduled post → Click "Edit"

**UI Elements:**
- Same as Create Content, plus: Current status badge, Action buttons (Save Changes, Delete, Publish Now, Reschedule)

**Actions & Behaviors:**
- Edit caption/media → Click "Save Changes" → Updates applied
- Click "Delete" → Confirmation → Content deleted
- Click "Publish Now" → Scheduled post published immediately
- Click "Reschedule" → Opens date/time picker → New schedule applied

---

#### Generate Content (AI) (`/brands/[brandId]/content-studio/generate`)

**Entry Points:**
- Content Studio → Click "Create Content" → Switch to "Generate with AI" tab

**UI Elements:**
- **Page Header**: "Generate Content with AI" title
- **Prompt Input**: Textarea for describing desired content
- **Generation Options**: Content type selector, Platform selector, Tone dropdown, Variations slider (1-5), "Use brand voice" toggle, Reference images upload
- **Generate Button**: "Generate" (primary, disabled until prompt entered)
- **Generated Results Grid**: Each result shows preview, caption (editable inline), "Use This", "Regenerate", "Save as Draft" buttons

**Actions & Behaviors:**
- Enter prompt → Select options → Click "Generate" → AI generates content → Results displayed
- Click "Use This" → Opens edit view with generated content pre-filled
- Click "Regenerate" → New variation generated
- Click "Save as Draft" → Content saved → Navigate to content studio

**States:**
- **Generating**: Progress bar with "AI is creating content..." message
- **Success**: Generated content displayed in grid
- **Error**: "Generation failed. Please try again" with retry option

---

### 4.3 Aisha AI Chat (`/brands/[brandId]/aisha-ai`)

**Entry Points:**
- Sidebar → Click "Aisha AI" (featured, gradient icon)
- Command palette → Search "Aisha AI"
- Quick Chat floating button (expands to full screen)

**UI Elements:**
- **Left Sidebar** (collapsible): "New Conversation" button, Conversation history list (searchable), Conversation actions (Delete, Archive)
- **Main Chat Area**:
  - **Header**: Current conversation title, brand mode toggle, conversation actions menu
  - **Messages Area**: User messages (right-aligned), AI messages (left-aligned with avatar), Streaming responses (word-by-word animation), Agent thinking process (collapsible), Content previews (post/reel cards)
  - **Input Area**: Text input, Attachment button, Brand mode toggle, Send button (gradient), Keyboard shortcut hint

**Actions & Behaviors:**
- Type message → Click "Send" or press Enter → Message sent → AI responds (streaming)
- Click "New Conversation" → New chat started → Conversation added to history
- Click conversation in history → Load conversation → Continue chatting
- Delete conversation → Confirmation → Removed from history
- Toggle brand mode → AI uses brand voice/persona in responses
- Upload image → AI analyzes and responds based on image
- Click content preview → Expand to full view
- Click "Publish"/"Schedule"/"Regenerate" on content cards

**States:**
- **Loading Conversation**: Skeleton messages
- **Streaming**: Word-by-word text animation, typing indicator
- **Thinking**: "Agent is thinking..." with progress steps
- **Error**: "Failed to send message. Please check your connection"
- **Empty Chat**: Welcome message with suggestion cards
- **Disconnected**: "Reconnecting..." banner (SignalR connection lost)

---

#### Generated Content Library (`/brands/[brandId]/aisha-ai/generated-content`)

**Entry Points:**
- Aisha AI → Click "Generated Content" tab

**UI Elements:**
- **Page Header**: "Generated Content" title
- **Filter Bar**: Type filter, Status filter, Date range picker
- **Content Grid**: Same as Content Studio grid
- **Actions per item**: Edit, Schedule, Delete, Publish Now

---

### 4.4 Calendar (`/brands/[brandId]/calendar`)

**Entry Points:**
- Sidebar → Click "Calendar"
- Command palette → Search "Calendar"

**UI Elements:**
- **Page Header**: "Calendar" title, "Create Post" button (primary)
- **View Toggle**: Month | Week | Day
- **Navigation**: Previous/Next buttons, "Today" button, Date picker
- **Calendar Grid**: Month view (7-column), Week view (hourly slots), Day view (detailed hourly)
- **Post Cards**: Preview thumbnail, caption (truncated), platform badge, scheduled time
- **AI Time Suggestions**: Highlighted slots with star icon (best posting times)
- **Drag-and-Drop**: Posts can be dragged to reschedule

**Actions & Behaviors:**
- Click "Create Post" → Navigate to create content with date pre-selected
- Click date cell → Create post for that date
- Click post card → Opens post detail dialog with actions (Edit, Delete, Publish Now, Reschedule)
- Drag post to new date/time → Reschedule dialog appears → Confirm → Post rescheduled
- Hover over post → Tooltip with caption and platform
- Click AI suggested time → "Use This Time" button → Opens scheduling dialog with time pre-filled
- Switch views (Month/Week/Day) → Calendar re-renders

**States:**
- **Loading**: Skeleton calendar grid
- **Empty**: "No posts scheduled" with illustration and CTA
- **Dragging**: Post card elevated with shadow, drop zones highlighted

---

### 4.5 Engagement Center (`/brands/[brandId]/engagement-center`)

**Entry Points:**
- Sidebar → Click "Engagement Center"
- Dashboard → Click critical comment notification

**UI Elements:**
- **Page Header**: "Engagement Center" title, stats summary (pending, done, critical)
- **Filter Panel** (left sidebar, collapsible on mobile): Status filter, Platform filter, Sentiment filter, Date range, Search input, Sort dropdown, "Clear Filters" button
- **Comment List**: Each card shows commenter info, comment text, platform badge, post reference, sentiment badge, engagement metrics, timestamp, status indicator, Action buttons (Reply, Mark as Done, Flag as Critical)
- **Comment Detail Panel** (opens when clicked): Full comment thread, AI insights, performance grade (A-F), engagement timeline, reply input, AI-suggested replies, "Send Reply" button
- **Bulk Actions Toolbar**: Select all, selected count, Actions (Mark as Done, Delete, Flag as Critical)

**Actions & Behaviors:**
- Click comment → Detail panel opens → View thread and AI insights
- Click "Reply" → Type reply → Click "Send Reply" → Reply posted
- Click AI-suggested reply → Inserted into reply input → Edit if needed → Send
- Click "Mark as Done" → Comment status changed → Removed from pending list
- Click "Flag as Critical" → Comment marked critical → Escalated for review
- Apply filters → Comment list filtered immediately
- Select multiple comments → Bulk actions toolbar appears → Bulk actions applied

**States:**
- **Loading**: Skeleton comment cards
- **Empty**: "No comments to review. Great job!" with illustration
- **Filtering**: Active filters shown as removable chips
- **Critical**: Red highlight and alert icon on critical comments

---

### 4.6 Content Hub (`/brands/[brandId]/content-hub/feed`)

**Entry Points:**
- Sidebar → Click "Content Hub"
- Command palette → Search "Content Hub"

**UI Elements:**
- **Page Header**: "Content Hub" title, "Published Content" subtitle
- **Filter Bar**: Platform filter, Date range picker, Performance filter
- **Published Posts Feed**: Each card shows media preview, caption (with "Read more"), platform badge, published date, engagement metrics (likes, comments, shares, reach, impressions), performance grade (A-F), sentiment analysis, Action buttons (View Insights, View on Platform)
- **Deep Insight Sheet** (opens when "View Insights" clicked): Slide-up panel with detailed analytics, engagement timeline graph, comment thread analysis, AI-generated insights, performance comparison, suggestions
- **Media Playback**: Video player modal, Image zoom modal

**Actions & Behaviors:**
- Click "Read more" → Caption expands
- Click post card → Post detail dialog opens
- Click "View Insights" → Deep insight sheet slides up
- Click "View on Platform" → Opens post on social platform in new tab
- Click video/image → Media player/zoom modal opens
- Apply filters → Feed filtered
- Scroll down → More posts loaded (infinite scroll)

**States:**
- **Loading**: Skeleton post cards
- **Empty**: "No published content yet" with CTA
- **Insight Loading**: Spinner in insight sheet

---

### 4.7 Brand DNA / Product Studio (`/brands/[brandId]/brand-dna`)

**Entry Points:**
- Sidebar → Click "Brand DNA"
- Command palette → Search "Brand DNA"

**UI Elements:**
- **Page Header**: "Brand DNA" title, tabs: Asset Collections | Collected Posts
- **Asset Collections Tab**:
  - Collection list (name, description, asset count, last updated, actions: View, Edit, Delete)
  - "Create Collection" button
  - Collection detail view: Asset grid with thumbnails, AI-generated tags, descriptions, status badges (Uploaded, Processing, Ready, Failed), "Use as reference" toggle, delete button
  - "Upload Assets" button (drag-drop)
- **Collected Posts Tab**: Platform selector, Page/account selector, Post grid with media previews, platform badges, dates, engagement metrics, training status badges
- **Content Reference Settings**: "Strict reference following" toggle, Reference image usage notes input

**Actions & Behaviors:**
- Click "Create Collection" → Dialog opens → Enter name/description → Create → Collection added
- Click collection → View assets → Upload more assets
- Upload assets → AI analyzes → Tags and descriptions generated → Status updates
- Toggle "Use as reference" → Asset marked as reference for AI generation
- Switch tabs → Content changes
- Select platform → Filtered collected posts shown

**States:**
- **Loading**: Skeleton cards
- **Uploading**: Progress bar on asset upload
- **Processing**: "AI analyzing..." spinner, status badge shows "Processing"
- **Empty**: "No collections yet. Create your first collection" with CTA

---

### 4.8 Knowledge Bank (`/brands/[brandId]/knowledge-bank`)

**Entry Points:**
- Sidebar → Click "Knowledge Bank"
- Command palette → Search "Knowledge Bank"

**UI Elements:**
- **Page Header**: "Knowledge Bank" title, "Add Knowledge" button (primary)
- **Knowledge Items List**: Each item shows title, category badge, word count, chunk count, status badge (Processing, Ready, Error), actions (View, Edit, Delete)
- **"Add Knowledge" Dialog**: Options - Create manually, Import from URL (single page or full site), Upload document
- **Knowledge Item Detail** (`/brands/[brandId]/knowledge-bank/[itemId]`): Full content view, content chunks (expandable), edit title/category, delete button
- **Collected Posts Section**: Platform selector, page/account selector, post cards with embeds, training status badges, infinite scroll

**Actions & Behaviors:**
- Click "Add Knowledge" → Dialog opens → Choose method → Submit → Item created
- Import from URL → AI scrapes and processes → Item added with status
- Upload document → File processed → Chunks created → Item added
- Click knowledge item → Detail view opens → View chunks
- Edit item → Update title/category → Save
- Delete item → Confirmation → Item removed

**States:**
- **Loading**: Skeleton list items
- **Processing**: "Processing..." status badge
- **Empty**: "No knowledge items. Add your first item" with CTA

---

### 4.9 Brand Settings (`/brands/[brandId]/settings`)

**Entry Points:**
- Sidebar → Click "Brand Settings"
- Command palette → Search "Brand Settings"

**UI Elements:**
- **Page Header**: "Brand Settings" title
- **Multi-step Wizard** (stepper at top): Step 1: Basic Info, Step 2: Platform Connections, Step 3: Page Management, Step 4: Content Preferences, Step 5: AI Configuration
- **Step 1**: Brand name, Website URL, Brand category, Brand logo upload, "Save" button
- **Step 2**: Connected platforms list with status, "Reconnect"/"Disconnect" buttons, connection health indicators
- **Step 3**: Platform tabs, page list with checkboxes, "Select All"/"Deselect All", "Save Selection" button
- **Step 4**: Posting frequency, automation level, content tone, max daily posts slider, "Save Preferences" button
- **Step 5**: Brand voice settings, AI assistant preferences, "Save AI Settings" button

**Actions & Behaviors:**
- Navigate steps → Click step indicator or Previous/Next buttons
- Edit basic info → Click "Save" → Changes saved
- Click "Reconnect" → OAuth flow → Platform reconnected
- Click "Disconnect" → Confirmation → Platform disconnected
- Select/deselect pages → Click "Save Selection" → Pages updated
- Update preferences/AI settings → Click "Save" → Settings saved

**States:**
- **Loading**: Spinner during save
- **Success**: "Settings saved" toast
- **Error**: "Failed to save. Please try again"
- **Disconnected**: Platform shows red indicator, "Reconnect" highlighted

---

## 5. Organization-Level Features

### 5.1 Brands List (`/brands`)

**Entry Points:**
- Sidebar → Click "Brands"
- Dashboard → Click "View all brands"
- Command palette → Search "Brands"

**UI Elements:**
- **Page Header**: "Brands" title, "Create Brand" button (primary)
- **Status Tabs**: Running | Needs attention | Approvals Pending | All Brands
- **Search Input**: "Search Brand" text field
- **Brand Cards Grid**: Each card shows brand logo, name, platform connection badges, status indicator, quick stats, action buttons (Review, Settings, Delete)
- **Empty State**: "No brands yet. Create your first brand" with CTA

**Actions & Behaviors:**
- Click status tab → Brands filtered by status
- Search brand → Results update in real-time
- Click "Review" → Navigate to brand overview
- Click "Settings" → Navigate to brand settings
- Click "Create Brand" → Navigate to `/new-brand/brand` (new brand flow)

**States:**
- **Loading**: Skeleton brand cards
- **Empty**: "No brands found" with illustration

---

### 5.2 Analytics (`/analytics`)

**Entry Points:**
- Sidebar → Click "Analytics"
- Command palette → Search "Analytics"

**UI Elements:**
- **Page Header**: "Analytics" title
- **Brand Selector**: Dropdown (All Brands or specific brand)
- **Period Selector**: 7D | 30D | 90D
- **Tabs**: Overview | Platforms | Content | Top Posts
- **Charts**: Engagement metrics, platform breakdown, content performance, top posts

**Actions & Behaviors:**
- Select brand/period → Analytics filtered → Charts re-render
- Click tab → Different analytics view shown
- Hover over charts → Tooltip with detailed data

**States:**
- **Loading**: Skeleton charts
- **Empty**: "No data available for selected period"

---

### 5.3 Billing & Credits (`/billing`)

**Entry Points:**
- Sidebar → Click "Billing"
- Command palette → Search "Billing"

**UI Elements:**
- **Credit Overview Card**: Current balance, usage this month, expiration date, "Buy Credits" button
- **Usage Analytics**: Consumption by feature, daily/monthly trends, breakdown by content type
- **Credit Packages** (`/billing/credit-packages`): Package cards (price, credits, bonus, price per credit), featured package highlighted
- **Payment Success/Cancel** pages

**Actions & Behaviors:**
- Click "Buy Credits" → Navigate to packages → Select package → Stripe checkout → Complete payment → Credits added
- View usage analytics → Scroll through historical data

**States:**
- **Loading**: Spinner during fetch
- **Processing Payment**: "Redirecting to secure checkout..."
- **Success**: "Payment successful! Credits added"
- **Low Credits**: Warning banner

---

### 5.4 Settings (`/settings`)

**Entry Points:**
- Sidebar → Click "Settings"

**UI Elements:**
- Organization info (editable), Social platform connections, Team invitations, Notification preferences, Timezone, Language

**Actions & Behaviors:**
- Edit info → Save → Changes applied
- Connect/disconnect platforms → OAuth flow or confirmation
- Invite members → Enter email → Select role → Send

---

### 5.5 Profile (`/profile`)

**Entry Points:**
- Header → Click user avatar → "Profile"

**UI Elements:**
- Profile picture upload, Name/Email inputs, Password change section, Notification preferences, Timezone, Language

**Actions & Behaviors:**
- Upload picture → File picker → Upload → Preview updated
- Edit name → Save → Profile updated
- Change password → Fill fields → Update → Success message

---

### 5.6 Members (`/members`)

**Entry Points:**
- Sidebar → Click "Members"

**UI Elements:**
- **Page Header**: "Members" title, "Invite Member" button
- **Members Table**: Name, Email, Role, Status, Joined Date, Actions (Change role, Remove)
- **Invite Dialog**: Email input, Role dropdown, "Send Invitation" button

**Actions & Behaviors:**
- Click "Invite Member" → Enter email → Select role → Send → Invitation sent
- Change role → Select new role → Confirm → Updated
- Remove member → Confirm → Removed

---

## 6. AI Assisted Drafts (`/ai-assisted-drafts`)

**Entry Points:**
- Sidebar → Click "AI Assisted Drafts"
- Dashboard → Click "Review Queue"

**UI Elements:**
- **Page Header**: Title, stats summary
- **Platform Tabs**: Facebook | Instagram
- **Page/Account Selector**: Dropdown
- **Status Tabs**: AI Generated | Approved | Scheduled | Published
- **Draft Cards**: Preview, caption, platform badge, scheduled date, actions (Approve, Edit, Delete, Publish Now)

**Actions & Behaviors:**
- Filter by platform/status/page → Drafts filtered
- Click "Approve" → Draft scheduled
- Click "Edit" → Opens dialog → Modify → Save
- Click "Delete" → Confirm → Discarded
- Click "Publish Now" → Published immediately

**States:**
- **Loading**: Skeleton cards
- **Empty**: "No drafts yet"
- **Success**: "Draft approved" toast

---

## 7. Scheduled Posts (`/scheduled-posts`)

**Entry Points:**
- Sidebar → Click "Scheduled Posts"

**UI Elements:**
- **Page Header**: Title, total count
- **Platform Filter**: All | Facebook | Instagram | TikTok
- **Post Cards**: Media preview, caption (hashtag highlighting), platform badge, account info, scheduled time, actions (Edit Schedule, Delete, Publish Now, Reschedule)

**Actions & Behaviors:**
- Filter by platform → Posts filtered
- Click "Edit Schedule" → Modify date/time → Save
- Click "Delete" → Confirm → Deleted
- Click "Publish Now" → Published immediately
- Click "Reschedule" → Pick new time → Applied

**States:**
- **Loading**: Skeleton cards
- **Empty**: "No scheduled posts"
- **Success**: "Post published" toast

---

## 8. Admin Features

Admin routes prefixed with `/admin`, accessible only to Admin/SuperAdmin roles.

### 8.1 Admin Dashboard (`/admin/dashboard`)

**Entry Points:**
- Login (admin users)
- Admin sidebar → "Dashboard"

**UI Elements:**
- Platform metrics cards (Total Users, Brands, Active Subscriptions, Revenue, Automations)
- Platform health indicators
- Quick access links
- Refresh button

**Actions & Behaviors:**
- Click refresh → Metrics updated
- Click metric card → Navigate to detailed view
- Click quick access → Navigate to section

**States:**
- **Loading**: Skeleton cards
- **Health Alert**: Red indicator if system issue

---

### 8.2 Users Management (`/admin/users`)

**Entry Points:**
- Admin sidebar → "Users"

**UI Elements:**
- **Filter Bar**: Search, Role filter, Status filter, Date range
- **Users Table**: Name, Email, Role, Status, Brands, Joined Date, Actions (View, Edit Role, Suspend)

**Actions & Behaviors:**
- Search/filter → Table filtered
- Click user → Navigate to `/admin/users/[userId]`
- Edit role/suspend → Confirm → Updated

#### User Details (`/admin/users/[userId]`)

**UI Elements:**
- User profile section, User's brands list, Activity log
- Action buttons: Edit User, View Billing, View Data Collection Logs

#### User Billing (`/admin/users/[userId]/billing`)

**UI Elements:**
- Credit balance, usage history, payment history, manual credit adjustment

**Actions & Behaviors:**
- Adjust credits → Enter amount → Adjust → Credits updated

---

### 8.3 Admin Analytics (`/admin/analytics`)

**Entry Points:**
- Admin sidebar → "Analytics"

**UI Elements:**
- **Filters**: Date range (7/30/90 days), Platform filter, Content type filter, Refresh
- **Metrics**: Content generation, Publishing, Scheduler, Conversations, Usage analytics
- **Charts**: Line, bar, pie charts

**Actions & Behaviors:**
- Select date range/filters → Metrics updated
- Hover charts → Tooltips

**States:**
- **Loading**: Skeleton charts
- **Dark Mode**: Charts adapt to theme

---

### 8.4 Invitations (`/admin/invitations`)

**Entry Points:**
- Admin sidebar → "Invitations"

**UI Elements:**
- **Page Header**: Title, "Create Invitation" button
- **Filter Bar**: Status filter, Email search, Date range
- **Invitations Table**: Email, Role, Status, Sent Date, Expiration, Actions (Resend, Revoke)
- **Create Dialog**: Email, Role, Expiration date, "Send Invitation"

**Actions & Behaviors:**
- Create invitation → Fill dialog → Send → Created
- Resend/Revoke → Confirm → Action applied

---

### 8.5 Contacts / Support (`/admin/contacts`)

**Entry Points:**
- Admin sidebar → "Contact Support"

**UI Elements:**
- **Stats**: Open, In-progress, Resolved tickets, Average response time
- **Filter**: Date range
- **Contacts Table**: Name, Email, Subject, Status, Date, Actions (View, Delete, Convert to Invitation)
- **Detail Dialog**: Full message, Status update, "Convert to Invitation"

**Actions & Behaviors:**
- Click contact → View details
- Update status → Mark in-progress/resolved
- Convert to invitation → Pre-filled dialog → Send

---

### 8.6 Legacy Admin Pages

Hidden from sidebar, accessible via command palette (⌘K):
- `/admin/usage-analytics`: Historical usage data
- `/admin/content-insights`: Content performance
- `/admin/conversations`: AI conversation monitoring
- `/admin/content-quality`: Quality tracking
- `/admin/user-engagement`: User activity metrics
- `/admin/published-content`: Platform-wide content
- `/admin/support-summary`: Support ticket statistics
- `/admin/troubleshoot`: SignalR status, background jobs, re-sync

---

## 9. Public Pages

### 9.1 Contact Support (`/contact`)

**Entry Points:**
- Landing page footer → "Contact Support"

**UI Elements:**
- Form: Name, Email, Subject, Message (textarea), "Send Message" button

**Actions & Behaviors:**
- Fill form → Send → Success message

---

### 9.2 FAQ (`/frequently-ask-question`)

**Entry Points:**
- Landing page footer → "FAQ"

**UI Elements:**
- FAQ accordion grouped by categories (Getting Started, Billing, Features, Troubleshooting)

**Actions & Behaviors:**
- Click question → Answer expands/collapses

---

### 9.3-9.5 Legal Pages

- **Privacy Policy** (`/privacy-policy`)
- **Terms & Conditions** (`/terms-and-condition`)
- **Terms of Service** (`/terms-of-service`)

**UI Elements:**
- Full legal text with sections

---

### 9.6 Delete App Data (`/user/delete-app-data`)

**Entry Points:**
- Direct navigation or profile settings link

**UI Elements:**
- Form: Email, Reason (textarea), Warning message, "Request Data Deletion" button (danger)

**Actions & Behaviors:**
- Fill form → Submit → Request submitted → Confirmation email sent

---

## 10. Shared Features

### 10.1 Notifications

#### In-App Notifications

**Access:** Header → Notification bell icon

**UI Elements:**
- Notification sheet (slide-down): Real-time feed, infinite scroll, mark as read/delete actions
- Notification dialog: Full details, context-aware action buttons (deep links)

**Actions & Behaviors:**
- Click bell → Sheet opens
- Click notification → Dialog opens → Click action → Navigate to page
- Mark as read/all/clear → Badge count updated
- Activity-based routing: PostPublished → Content Hub, CommentMarkedCritical → Engagement Center

**States:**
- **Unread Badge**: Red dot with count
- **Real-time Updates**: SignalR push notifications

#### Browser Notifications

**Access:** Automatic (system events)

**Actions & Behaviors:**
- First generation → Permission request → Grant/Deny
- If granted → Notification shown when tab hidden → Click → Focus tab

#### Generation Notifications

**Actions & Behaviors:**
- AI generation complete → Sound plays (if enabled) → Browser notification shown
- Toggle sound in settings

---

### 10.2 Command Palette (⌘K)

**Access:** ⌘K (Mac) or Ctrl+K (Windows/Linux)

**UI Elements:**
- Modal: Search input, filtered route list (icon, title, description), role-based filtering, recent routes

**Actions & Behaviors:**
- Press ⌘K → Modal opens → Input focused
- Type → Routes filtered
- Arrow keys → Navigate → Enter → Navigate to route
- Escape/click outside → Close

---

### 10.3 Quick Chat (Floating AI Assistant)

**Access:** Floating button (bottom-right, brand routes only)

**UI Elements:**
- Floating toggle: Gradient ring animation
- Slide-out sidebar: Glassmorphism backdrop, chat interface
- Full-screen mode: Spring animations, full Aisha AI features

**Actions & Behaviors:**
- Click button → Sidebar slides out → Chat
- Click expand → Full-screen mode
- Same features as main Aisha AI (section 4.3)
- SignalR real-time, conversation context sharing

---

### 10.4 Theme Toggle (Dark Mode)

**Access:** Header → Theme icon (sun/moon)

**Actions & Behaviors:**
- Click toggle → Switch light/dark
- System preference detected on first visit
- Selection persisted (localStorage)
- All components adapt

---

### 10.5 SignalR Real-Time Communication

**Functionality:**
- AI response streaming, live notifications, agent thinking visibility, content readiness, activity feed updates, comment updates

**Connection States:**
- **Connected**: Green indicator
- **Connecting**: Yellow, "Connecting..."
- **Disconnected**: Red, "Reconnecting..."
- **Failed**: Error banner, "Connection failed. Refresh"

**Auto-Reconnection:**
- Automatic attempts with exponential backoff (1s, 2s, 4s, 8s, max 30s)
- Manual retry button if fails

---

## Quick Reference: Common User Flows

### First-Time User Onboarding

1. Landing page → "Sign Up"
2. Fill form → Create account
3. Check email → Click verification link
4. Complete 9-step onboarding: Welcome → Brand creation → Platform selection → Page selection → Ownership → Content selection → Preferences → Brand voice → Another brand → Dashboard
5. Start using platform

---

### Creating and Publishing Content

**Manual:**
1. Content Studio → "Create Content"
2. Select platforms → Upload media → Write caption
3. Choose: "Publish now" or "Schedule for later"
4. Click button → Success toast

**AI-Assisted:**
1. Content Studio → "Create Content" → "Generate with AI" tab
2. Enter prompt → Select options → "Generate"
3. Review → "Use This" → Edit → Schedule/Publish

**Via Aisha AI Chat:**
1. Aisha AI → Type prompt → AI generates
2. Review preview → "Publish" or "Schedule"

---

### Responding to Engagement

1. Engagement Center
2. Apply filters
3. Click comment → Detail panel opens
4. Review AI insights
5. Click AI-suggested reply or type custom
6. "Send Reply" → Reply posted
7. "Mark as Done" → Complete

---

### Purchasing Credits

1. Billing → View balance/usage
2. "Buy Credits" → Select package
3. Stripe checkout → Complete payment
4. Success → Credits added

---

### Managing Team Members

1. Members → "Invite Member"
2. Enter email → Select role → Send
3. User receives email → Clicks link → Creates account
4. User appears in list as "Active"

---

## Support Playbook

### Common Issues and Solutions

**Problem**: User doesn't see their Facebook page
- **Fix**: Settings → Social Connections → "Reconnect" Facebook → Ensure "Manage Pages" permission checked → Refresh

**Problem**: Content generation is paused
- **Fix**: Dashboard → Shuffle Card (Operations) → "Resume all Automation"

**Problem**: Can't find a brand
- **Fix**: Brands → "All Brands" tab → Use "Search Brand" input → Check permissions if still not found

**Problem**: Payment issue
- **Fix**: Billing → "Buy Credits" → If Stripe fails, try different browser or contact support

**Problem**: AI not responding in chat
- **Check**: SignalR indicator (header) should be green
- **Fix**: Wait for auto-reconnect or refresh page

**Problem**: Scheduled post didn't publish
- **Check**: Scheduled Posts → Check status
- **Causes**: Token expired (reconnect), media validation failed, insufficient credits
- **Fix**: Reconnect/fix media/add credits → "Publish Now"

**Problem**: Comments not showing in Engagement Center
- **Fix**: Clear filters → Check "All" status → Ensure SignalR connected

**Problem**: Low credits warning
- **Action**: Billing → Buy Credits → Complete purchase
- **Prevention**: Monitor Usage Analytics

---

*This document serves as the single source of truth for how Aisha Amplifier works from a user's perspective. All features documented are currently live and accessible through the UI. For technical implementation details, refer to the codebase in the `features/` directory.*
