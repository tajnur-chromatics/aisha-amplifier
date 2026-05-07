# Aisha Amplifier - Complete Feature List

**Last Updated:** April 13, 2026  
**Version:** 1.0.0

This document provides a comprehensive feature list organized by user journey and partitioned by role (Admin vs User). Every feature in the Aisha Amplifier platform is documented here.

---

## Table of Contents

- [User Role Features](#user-role-features)
  - [1. Public & Authentication Journey](#1-public--authentication-journey)
  - [2. Onboarding Journey](#2-onboarding-journey)
  - [3. Organization-Level Features](#3-organization-level-features)
  - [4. Brand-Level Features](#4-brand-level-features)
    - [4.1 Brand Overview](#41-brand-overview)
    - [4.2 Content Creation](#42-content-creation)
    - [4.3 Content Operations](#43-content-operations)
    - [4.4 Brand Settings & Management](#44-brand-settings--management)
  - [5. Social Media Integration](#5-social-media-integration)
  - [6. Billing & Subscription](#6-billing--subscription)
  - [7. Profile & Account Management](#7-profile--account-management)
- [Admin Role Features](#admin-role-features)
  - [1. Admin Dashboard](#1-admin-dashboard)
  - [2. User Management](#2-user-management)
  - [3. Analytics & Insights](#3-analytics--insights)
  - [4. Support & Contacts](#4-support--contacts)
  - [5. Content Oversight](#5-content-oversight)
- [Shared Features](#shared-features)
- [Technical Features](#technical-features)

---

## User Role Features

### 1. Public & Authentication Journey

#### 1.1 Landing & Marketing Pages
- **Landing Page** (`/`)
  - Hero section with value proposition
  - Feature showcase (AI co-pilot, performance insights, brand DNA)
  - Call-to-action for signup
  - Marketing content carousel

- **Public Pages**
  - Contact Support (`/contact`)
  - Frequently Asked Questions (`/frequently-ask-question`)
  - Privacy Policy (`/privacy-policy`)
  - Terms and Conditions (`/terms-and-condition`)
  - Terms of Service (`/terms-of-service`)
  - Delete App Data Request (`/user/delete-app-data`)

#### 1.2 Authentication Flow
- **Login** (`/login`)
  - Email/password authentication
  - 2FA (Two-Factor Authentication) support
  - Remember me functionality
  - Marketing feature carousel on side panel
  - Redirect to dashboard based on role

- **Sign Up** (`/signup`)
  - Account creation with email validation
  - Password strength requirements
  - Terms acceptance

- **Email Verification** (`/verify-email`)
  - Email confirmation flow
  - Resend verification email

- **OTP Verification** (`/verify-otp`)
  - Two-factor authentication code entry
  - Code resend functionality

- **Forgot Password** (`/forgot-password`)
  - Password reset request via email
  - Email validation

- **Password Reset** (`/password-reset`)
  - New password entry with confirmation
  - Password strength validation

- **Accept Invitation** (`/accept-invite`)
  - Join organization via invitation link
  - Account setup for invited users

#### 1.3 OAuth Social Connections
- **Facebook OAuth** (`/connect-facebook`)
  - Connect Facebook account
  - Page selection after connection
  - Token management

- **Instagram OAuth** (`/connect-instagram`)
  - Connect Instagram Business account
  - Account selection after connection
  - Token management

- **TikTok OAuth** (`/connect-tiktok`)
  - Connect TikTok account
  - Account authorization flow
  - Token management

---

### 2. Onboarding Journey

#### 2.1 Initial Onboarding Flow
- **Welcome Step** (`/onboarding/welcome`)
  - Choose single brand or multi-brand setup
  - Introduction to platform

- **Brand Creation** (`/onboarding/brand`)
  - Enter brand name and website
  - AI-powered brand profile generation
  - Brand category selection
  - Brand logo upload
  - Website scraping for brand information

- **Platform Selection** (`/onboarding/platform`)
  - Choose social media platforms (Facebook, Instagram, TikTok)
  - Connect social accounts if not already connected

- **Page Selection** (`/onboarding/page`)
  - Select specific Facebook pages
  - Select Instagram business accounts
  - Select TikTok accounts

- **Ownership Confirmation** (`/onboarding/ownership`)
  - Review connected pages/accounts
  - Confirm brand ownership
  - Grouped by platform

- **Content Selection** (`/onboarding/choose-content`)
  - Choose content types to generate (Posts, Images, Reels)
  - Content preferences setup

- **Preferences** (`/onboarding/preference`)
  - AI assistance level configuration
  - Posting frequency preferences
  - Content tone and style preferences
  - Brand configuration form

- **Brand Voice** (`/onboarding/brand-voice`)
  - Define brand voice and tone
  - AI training on brand personality
  - Content guidelines setup

- **Another Brand** (`/onboarding/another-brand`)
  - Option to add another brand
  - Navigate to dashboard when done

#### 2.2 New Brand Flow (for existing users)
- **Create Brand** (`/new-brand/brand`)
  - Same as onboarding brand creation
  - Progress tracking with localStorage

- **Platform Selection** (`/new-brand/platform`)
  - Add platforms to new brand

- **Page Selection** (`/new-brand/page`)
  - Select pages for new brand

- **Ownership** (`/new-brand/ownership`)
  - Confirm ownership for new brand

- **Choose Content** (`/new-brand/choose-content`)
  - Content type selection

- **Preference** (`/new-brand/preference`)
  - AI and posting preferences

- **Complete** (`/new-brand/complete`)
  - Onboarding completion
  - Navigate to brand dashboard

---

### 3. Organization-Level Features

#### 3.1 Dashboard (Organization)
- **Main Dashboard** (`/dashboard`)
  - Overview of all brands
  - Critical activity feed
  - Performance metrics across brands
  - Quick access to brand features
  - Activity type filtering (PostPublished, CommentMarkedCritical, etc.)
  - Real-time activity updates via SignalR

#### 3.2 Brand Management
- **Brands List** (`/brands`)
  - View all brands in organization
  - Switch between brands
  - Create new brand
  - Brand status indicators

#### 3.3 Organization Analytics
- **Analytics** (`/analytics`)
  - Cross-brand performance metrics
  - Content generation statistics
  - Publishing success rates
  - Engagement metrics

#### 3.4 Organization Settings
- **Settings** (`/settings`)
  - Organization-level configuration
  - Social platform connections
  - Team member invitations
  - Notification preferences

---

### 4. Brand-Level Features

#### 4.1 Brand Overview

- **Brand Overview** (`/brands/[brandId]/overview`)
  - Brand performance dashboard
  - Key metrics and KPIs
  - Recent activity feed
  - Quick stats (scheduled posts, published content, engagement)
  - Content calendar preview
  - Platform-specific metrics

---

#### 4.2 Content Creation

##### 4.2.1 Content Studio (`/brands/[brandId]/content-studio`)
- **Content Library**
  - View all content (drafts, scheduled, published)
  - Filter by status, platform, date
  - Search functionality
  - Bulk actions

- **Create Content** (`/brands/[brandId]/content-studio/create`)
  - Manual post creation
  - Multi-platform publishing (Facebook, Instagram, TikTok)
  - Content type selection (Post, Image, Reel)
  - Media upload (images, videos)
  - Caption writing with hashtag suggestions
  - Preview before publishing
  - Schedule or publish immediately

- **Edit Content** (`/brands/[brandId]/content-studio/edit`)
  - Modify existing content
  - Update captions and media
  - Reschedule posts
  - Platform-specific editing

- **Generate Content** (`/brands/[brandId]/content-studio/generate`)
  - AI-assisted content generation
  - Template-based creation
  - Batch content generation
  - Content customization options

##### 4.2.2 Aisha AI (`/brands/[brandId]/aisha-ai`)
- **AI Chat Interface**
  - Real-time conversation with AI assistant
  - Streaming responses (word-by-word)
  - Agent thinking process visibility
  - Brand mode toggle (brand-aware responses)
  - Multi-turn conversations
  - Conversation history sidebar

- **Content Generation via Chat**
  - Generate posts through natural language
  - Create images via AI prompts
  - Generate reels/videos
  - Preview generated content in chat
  - Edit captions inline
  - Regenerate content

- **Publish & Schedule from Chat**
  - Publish generated content immediately
  - Schedule content for later
  - Multi-platform scheduling
  - Platform-specific customization

- **Conversation Management**
  - Create new conversations
  - View conversation history
  - Delete conversations
  - Archive conversations
  - Search conversations

- **Generated Content Library** (`/brands/[brandId]/aisha-ai/generated-content`)
  - View all AI-generated content
  - Filter by type, status, date
  - Edit and schedule content
  - Export content

##### 4.2.3 AI Assisted Drafts (`/ai-assisted-drafts`)
- **Draft Management**
  - View AI-assisted draft posts
  - Review and edit drafts
  - Schedule approved drafts
  - Delete unwanted drafts
  - Platform-specific drafts (Facebook, Instagram)

##### 4.2.4 AI Assistant Settings (`/ai-assistant-settings`)
- **AI Configuration**
  - AI assistant preferences
  - Content generation settings
  - Tone and style customization
  - Brand voice configuration
  - AI training data management

---

#### 4.3 Content Operations

##### 4.3.1 Calendar (`/brands/[brandId]/calendar`)
- **Content Calendar**
  - Monthly/weekly/daily views
  - Visual content scheduling
  - Drag-and-drop rescheduling
  - Platform color coding
  - Content preview on hover
  - Timezone-aware scheduling
  - Peak engagement time suggestions

- **Calendar Management**
  - Create posts from calendar
  - Edit scheduled posts
  - Delete scheduled posts
  - Filter by platform
  - Filter by content type

##### 4.3.2 Scheduled Posts (`/scheduled-posts`)
- **Post Queue**
  - View all scheduled posts
  - Platform-specific cards (Facebook, Instagram, TikTok)
  - Post previews with media
  - Caption display with hashtag highlighting
  - Scheduled time display (local timezone)

- **Post Actions**
  - Edit schedule
  - Delete scheduled posts
  - Publish now (immediate publishing)
  - Reschedule posts
  - Platform account information display

##### 4.3.3 Engagement Center (`/brands/[brandId]/engagement-center`)
- **Comment Management**
  - View all comments across platforms
  - Filter by status (pending, done, critical)
  - Filter by platform, sentiment, date
  - Search comments
  - Sort by date, sentiment, engagement

- **Comment Details**
  - Full comment thread view
  - AI-powered sentiment analysis
  - AI insights and recommendations
  - Engagement metrics
  - Performance grade (A-F)

- **Reply Management**
  - Manual reply to comments
  - AI-generated reply suggestions
  - Schedule replies
  - Bulk reply actions
  - Reply audit trail

- **Bulk Actions**
  - Select multiple comments
  - Mark as done (bulk)
  - Delete comments (bulk)
  - Select all functionality
  - Bulk action toolbar

- **Mobile & Tablet Support**
  - Responsive filter panel
  - Mobile-optimized comment list
  - Touch-friendly interactions

##### 4.3.4 Content Hub (`/brands/[brandId]/content-hub/feed`)
- **Published Content Feed**
  - View all published posts
  - Platform filtering
  - Date range filtering
  - Performance metrics display

- **Post Insights**
  - Engagement metrics (likes, comments, shares)
  - Reach and impressions
  - Sentiment analysis
  - Performance grade
  - Deep insight analysis

- **Deep Insight Sheet**
  - Detailed post analytics
  - AI-generated insights
  - Engagement timeline
  - Comment thread analysis
  - Performance recommendations

- **Media Playback**
  - Video player modal
  - Image zoom
  - Media type indicators

##### 4.3.5 Product Studio / Brand DNA (`/brands/[brandId]/brand-dna`)
- **Asset Collection Management**
  - Collection creation with name and description
  - Asset upload with AI-powered analysis
  - AI-generated tags and descriptions
  - Asset status tracking (Uploaded, Processing, Ready, Failed)
  - Use as content reference toggle
  - Asset deletion with confirmation
  - Collection filtering and search
  - Pagination support

- **Collected Posts**
  - Post collection from connected social accounts
  - Visual grid display with media previews
  - Post metadata display (platform, date, engagement)

- **Brand Asset Processing**
  - Automatic tag generation
  - Description generation
  - Processing error handling
  - Status-based UI states (skeleton loading, error states)

- **Content Reference Management**
  - Mark assets as reference content
  - Reference image usage notes
  - Strict reference following toggle
  - Reference image preferences

##### 4.3.6 Brand DNA (Legacy Section)
- **Brand Identity**
  - Brand voice and tone analysis
  - Content style guidelines
  - Visual identity elements
  - Target audience definition
  - Brand personality traits

- **AI Training Data**
  - View trained content
  - Training status
  - Retraining options
  - Training history

##### 4.3.7 Quick Chat
- **Floating AI Assistant**
  - Floating toggle button with gradient ring animation
  - Slide-out sidebar with glassmorphism backdrop
  - Full-screen expansion mode with spring animations
  - Available across all brand routes

- **Chat Interface**
  - Chat history modal with search functionality
  - New conversation creation
  - Suggestion cards with icon backgrounds
  - Personalized greeting with user's first name
  - Animated empty state with spinning conic-gradient ring

- **Message Features**
  - Message animations (framer-motion spring)
  - AI avatar with gradient ring
  - Typing indicator with pulsing dots
  - Streaming responses with agent progress
  - Content preview rendering (Facebook, Instagram posts/reels)

- **Input & Controls**
  - Floating input container with gradient send button
  - Keyboard shortcuts (Enter to send, Shift+Enter for new line)
  - Brand mode toggle
  - SignalR real-time connection
  - Conversation context sharing

##### 4.3.8 Knowledge Bank (`/brands/[brandId]/knowledge-bank`)
- **Knowledge Items Management**
  - Create knowledge items
  - Import from URLs (single page or full site)
  - Upload documents
  - Categorize content (FAQ, Product Info, Brand Guide, etc.)
  - Status tracking (Processing, Ready, Error)

- **Knowledge Item Details**
  - View content chunks
  - Edit title and category
  - View word count and chunk count
  - Processing error details
  - Delete knowledge items

- **Collected Posts** (`/knowledge-bank`)
  - Historical Facebook posts
  - Historical Instagram posts
  - Historical TikTok posts
  - Platform-specific post cards with embeds
  - Training status badges
  - Infinite scroll pagination
  - Platform selector (Facebook, Instagram, TikTok)
  - Page/account selector

##### 4.4.4 Page Preferences
- **AI-Generated Content Settings**
  - Country and language preferences per page
  - Main content and sub-content definitions
  - Post type configurations (carousel, reels, static, etc.)
  - Target audience specifications
  - Emoji and hashtag usage toggles
  - Reference image settings and strictness levels
  - Max daily post limits (0-8 slider)
  - Autonomy type configurations (fully autonomous, manual approval, etc.)
  - Edit preferences dialog with real-time updates

##### 4.4.5 Posting Time Optimization
- **AI-Powered Best Time Suggestions**
  - Engagement pattern analysis (past posts, reactions, comments, views)
  - Day-of-week and hour recommendations with confidence scores
  - UTC-to-local time conversion utilities
  - Calendar slot highlighting for recommended times
  - Reschedule dialog with AI time suggestions
  - "Use This" button for quick time adoption
  - Cross-platform time optimization
  - Manual override capability

##### 4.4.6 Target Audience Management
- **Audience Definition**
  - Demographic settings (age ranges, gender focus)
  - Geographic targeting (global, country, region, city)
  - Interest and pain point definitions
  - Behavioral patterns (active time slots, content preferences)
  - Content format preferences (video, images, text, stories, reels, polls)
  - Engagement style tracking (comments, shares, likes, DMs, saves)
  - Persona summary generation
  - Audience CRUD operations with pagination

##### 4.4.7 User Comments Management
- **Social Media Comment Moderation**
  - Paginated comment retrieval by post ID
  - Sentiment analysis display (positive, negative, neutral)
  - Critical comment flagging and review workflow
  - AI-generated reply tracking and editing
  - Optimistic UI updates for mark-as-reviewed
  - Comment deletion and reply cancellation
  - Support for both AI-generated and custom-generated posts
  - Facebook, Instagram, and TikTok comment dialogs

---

#### 4.4 Brand Settings & Management

##### 4.4.1 Brand Settings (`/brands/[brandId]/settings`)
- **Multi-step Settings Wizard**
  - Step 1: Basic brand information
  - Step 2: Social platform connections
  - Step 3: Page/account selection
  - Step 4: Content preferences
  - Step 5: AI assistant configuration

- **Platform Connections**
  - Connect/disconnect Facebook
  - Connect/disconnect Instagram
  - Connect/disconnect TikTok
  - View connection status
  - Reconnect expired tokens

- **Page Management**
  - Select active Facebook pages
  - Select active Instagram accounts
  - Select active TikTok accounts
  - Switch between connected pages

##### 4.4.2 Social Connections
- **Facebook Connections**
  - Page connection management
  - Permission scopes
  - Token refresh
  - Connection health monitoring

- **Instagram Connections**
  - Business account linking
  - Account selection
  - Token management

- **TikTok Connections**
  - Account authorization
  - Connection status
  - Token refresh

##### 4.4.3 Image Editor (`/image-editor`)
- **Canvas Editing**
  - Konva.js-based canvas
  - Zoom controls (in/out)
  - Undo/redo history
  - Canvas size configuration
  - Background color selection

- **Image Tools**
  - Upload images
  - Image positioning
  - Image resizing and scaling
  - Rotation
  - Flip horizontal/vertical
  - Opacity adjustment
  - Filters (blur, etc.)
  - Delete images

- **Text Tools**
  - Add text overlays
  - Font selection
  - Font size adjustment
  - Text color
  - Text alignment
  - Bold, italic, underline
  - Text rotation

- **Shape Tools**
  - Add shapes (rectangle, circle, triangle, diamond, pentagon, hexagon)
  - Shape fill color
  - Shape border color
  - Shape border width
  - Shape opacity
  - Shape rotation

- **Drawing Tools**
  - Freehand drawing
  - Brush size
  - Brush color
  - Eraser tool

- **Layers Panel**
  - View all layers
  - Reorder layers
  - Toggle layer visibility
  - Select layers

- **Export & Save**
  - Save to localStorage
  - Export as PNG
  - Export as JPEG
  - Download edited image

---

### 5. Social Media Integration

#### 5.1 Social Studio (`/social-studio`)
- **Centralized Social Management**
  - View all social accounts
  - Cross-platform content management
  - Unified posting interface

#### 5.2 AI-Generated Posts
- **Instagram Posts** (`/ai-generated-instagram-posts`)
  - View AI-generated Instagram posts
  - Schedule posts
  - Publish immediately
  - Edit captions
  - Post status tracking

- **Facebook Posts** (`/ai-generated-facebook-posts`)
  - View AI-generated Facebook posts
  - Schedule posts
  - Publish immediately
  - Edit captions
  - Post status tracking

#### 5.3 Auto-Generated Posts
- **Auto-Generated Content**
  - Automated content creation
  - Scheduled publishing
  - Platform-specific formatting
  - Delete scheduled posts

#### 5.4 Content Generators
- **Custom Post Generator** (`/custom-post-generator`)
  - Generate text posts
  - Customize tone and style
  - Platform-specific formatting

- **Image Generator** (`/image-generator`)
  - AI image generation
  - Prompt-based creation
  - Image customization

- **Reel Generator** (`/reel-generator`)
  - AI video/reel generation
  - Template-based creation
  - Video customization

#### 5.5 AI Training
- **AI Model Training**
  - Train AI on brand content
  - Training data management
  - Training status monitoring
  - Model performance tracking

#### 5.6 Persona Management
- **Brand Persona**
  - Define brand personality
  - Target audience configuration
  - Content preferences
  - Voice and tone settings

#### 5.7 Custom Prompts
- **Prompt Library**
  - Create custom prompts
  - Save prompt templates
  - Organize by category
  - Reuse prompts

#### 5.8 Safety & Guardrails
- **Content Guardrails**
  - Content safety filters
  - Brand compliance checks
  - Inappropriate content blocking
  - Approval workflows

#### 5.9 Data Collection
- **Social Data Collection**
  - Collect historical posts
  - Collect engagement data
  - Data processing status
  - Collection logs

---

### 6. Billing & Subscription

#### 6.1 Billing Dashboard (`/billing`)
- **Credit Overview**
  - Current credit balance
  - Credit usage statistics
  - Usage history
  - Credit expiration dates

- **Usage Analytics**
  - Credit consumption by feature
  - Daily/monthly usage trends
  - Usage breakdown by content type
  - Pagination for historical data

#### 6.2 Credit Packages (`/billing/credit-packages`)
- **Package Selection**
  - View available credit packages
  - Compare packages (price, credits, bonus)
  - Featured package highlighting
  - Price per credit calculation

- **Checkout**
  - Stripe integration
  - Secure payment processing
  - Checkout session creation
  - Redirect to Stripe checkout

- **Payment Success** (`/billing/payment-success`)
  - Payment confirmation
  - Credit balance update
  - Receipt information

- **Payment Cancel** (`/billing/payment-cancel`)
  - Payment cancellation handling
  - Retry options
  - Back to billing

#### 6.3 Admin Billing
- **User Credit Management** (`/admin/users/[userId]/billing`)
  - View user credit balance
  - View user credit usage
  - Admin credit adjustments

---

### 7. Profile & Account Management

#### 7.1 User Profile (`/profile`)
- **Profile Information**
  - View/edit name
  - View/edit email
  - Profile picture upload
  - Password change

- **Account Settings**
  - Notification preferences
  - Timezone settings
  - Language preferences

#### 7.2 Members (`/members`)
- **Team Management**
  - View team members
  - Invite new members
  - Role assignment
  - Member permissions

---

## Admin Role Features

### 1. Admin Dashboard

#### 1.1 Admin Dashboard (`/admin/dashboard`)
- **Platform Overview**
  - Total users count
  - Total brands count
  - Active subscriptions
  - Revenue metrics
  - Platform health indicators
  - Quick access to admin features

---

### 2. User Management

#### 2.1 Users List (`/admin/users`)
- **User Directory**
  - View all platform users
  - Search users
  - Filter by role, status, date
  - User count and statistics

#### 2.2 User Details (`/admin/users/[userId]`)
- **User Profile**
  - View user information
  - Edit user details
  - View user's brands
  - View user activity

#### 2.3 User Billing (`/admin/users/[userId]/billing`)
- **Billing Information**
  - User credit balance
  - Credit usage history
  - Payment history
  - Manual credit adjustments

#### 2.4 User Data Collection Logs (`/admin/users/[userId]/data-collection-logs`)
- **Collection History**
  - View user's data collection logs
  - Collection status
  - Error logs
  - Collection timestamps

#### 2.5 Invitations (`/admin/invitations`)
- **Invitation Management**
  - View all invitations
  - Create new invitations
  - Revoke invitations
  - Track invitation status (pending, accepted, expired)
  - Resend invitations
  - Filter by status, email, date range
  - Expiration date tracking
  - Cancel active invitations

- **Accept Invitation Flow** (Public Route)
  - Token validation and invitation details display
  - Account creation form with pre-filled data
  - Silent auto-login after acceptance
  - 2FA fallback if required
  - Terms & conditions acceptance

---

### 3. Analytics & Insights

#### 3.1 Analytics (`/admin/analytics`)
- **Content Generation Metrics**
  - Total content generated
  - Content by type (images, posts, reels)
  - Generation success rate
  - Failed generations

- **Publishing Metrics**
  - Total published content
  - Publishing by platform (Facebook, Instagram, TikTok)
  - Scheduled vs instant publishing
  - Publishing success rate
  - Publishing errors by reason (token expired, invalid media, rate limit, unknown)

- **Scheduler Metrics**
  - Total scheduled posts
  - Scheduled posts by platform
  - Publishing queue status

- **Conversation Metrics**
  - Total conversations
  - Conversation completion rate
  - Conversation abandonment rate
  - Regeneration rate
  - Peak usage hours
  - Daily conversation trends
  - Monthly conversation breakdown

- **Usage Analytics**
  - Platform usage statistics
  - User activity trends
  - Feature adoption rates
  - Time-based usage patterns

- **Filtering & Controls**
  - Date range selector (7, 30, 90 days)
  - Platform filter
  - Content type filter
  - Refresh data
  - Dark mode support

#### 3.2 Usage Analytics (Legacy) (`/admin/usage-analytics`)
- Historical usage data
- User engagement metrics
- Feature utilization

#### 3.3 Content Insights (Legacy) (`/admin/content-insights`)
- Content performance data
- Generation quality metrics
- Content trends

#### 3.4 Content Quality (Legacy) (`/admin/content-quality`)
- Quality percentage tracking
- Content quality trends
- Quality by user/brand

#### 3.5 User Engagement (Legacy) (`/admin/user-engagement`)
- User activity metrics
- Engagement rates
- Retention statistics

---

### 4. Support & Contacts

#### 4.1 Contacts (`/admin/contacts`)
- **Support Ticket Dashboard**
  - Open tickets count and status overview
  - In-progress tickets tracking
  - Resolved tickets metrics
  - Average response time calculation

- **Contact Request Management**
  - View all contact form submissions
  - Paginated contact messages table
  - Filter by date range
  - View contact details in dialog
  - Delete contact requests
  - Convert contacts to platform invitations

- **Support Summary Stats**
  - Real-time metrics display
  - Open/in-progress/resolved ticket counts
  - Response time analytics
  - Ticket volume trends

#### 4.2 Support Summary (`/admin/support-summary`)
- **Support Analytics**
  - Total support tickets
  - Average response time
  - Resolution rate
  - Ticket volume trends
  - Common issues analysis

---

### 5. Content Oversight

#### 5.1 Published Content (`/admin/published-content`)
- **Platform-wide Content**
  - View all published content across users
  - Filter by user, brand, platform, date
  - Content statistics
  - Publishing trends

#### 5.2 Conversations (`/admin/conversations`)
- **AI Conversation Monitoring**
  - View user conversations with AI
  - Monitor conversation quality
  - Track conversation outcomes
  - Identify issues

---

## Shared Features

### Real-Time Communication
- **SignalR WebSocket Integration**
  - Real-time AI response streaming
  - Live notification updates
  - Agent thinking process visibility
  - Content readiness notifications
  - Connection state management
  - Auto-reconnection handling
  - Conversation group management

### Notifications
- **In-App Notifications**
  - Real-time notification feed with infinite scroll
  - Mark single/all as read
  - Delete notifications
  - Activity type-based routing (deep links)
  - Context-aware navigation buttons
  - Notification dialog with metadata parsing
  - Notification sheet from header bell icon

- **Browser Notifications**
  - Native browser push notifications
  - Permission request workflow
  - Tab-aware notification delivery (only when tab hidden)
  - Custom notification icons and messages
  - Permission state management (default, granted, denied, unsupported)

- **Generation Notifications**
  - Sound notification on AI generation complete
  - Browser notification with content type label
  - Lazy permission request on first generation
  - Toggle sound on/off

### Search & Navigation
- **Command Palette** (`⌘K`)
  - Quick navigation to any page
  - Search routes by name or keywords
  - Role-based route filtering
  - Keyboard shortcut support

- **Sidebar Navigation**
  - Role-based menu items
  - Collapsible sidebar
  - Active route highlighting
  - Featured route badges
  - Coming soon badges

### Theme & UI
- **Dark Mode**
  - System preference detection
  - Manual theme toggle
  - Persistent theme selection
  - Dark mode optimized components

- **Responsive Design**
  - Mobile-first layout
  - Tablet optimization
  - Desktop full features
  - Touch-friendly interactions

---

## Technical Features

### Performance & Optimization
- **React Query Caching**
  - Automatic data refetching
  - Stale time configuration
  - Optimistic updates
  - Cache invalidation

- **Lazy Loading**
  - Component-level code splitting
  - Route-based lazy loading
  - Image optimization
  - Dynamic imports

- **State Management**
  - React Context for global state
  - Local state with useState
  - Form state with React Hook Form
  - Server state with React Query

### Security
- **JWT Authentication**
  - Token-based auth
  - Auto token injection via Axios
  - Token expiration handling
  - 401 unauthorized auto-logout

- **Role-Based Access Control (RBAC)**
  - Admin guard for admin routes
  - Role guard for authenticated routes
  - Route filtering by role
  - Permission-based feature access

- **API Security**
  - CSRF protection
  - Request interceptors
  - Response error handling
  - Offline detection

### Testing
- **Unit Testing**
  - Vitest + React Testing Library
  - Component testing
  - Hook testing
  - Service mocking

- **E2E Testing**
  - Playwright integration
  - Login flow tests
  - Critical user journey tests

### Developer Tools
- **Test Cards Page** (`/test-cards`)
  - localStorage synchronization testing
  - Cross-tab and same-tab multi-instance state management
  - useSyncExternalStore demonstration
  - Custom event dispatching for state updates
  - Educational tool for common React gotchas

- **Code Quality**
  - Biome formatting
  - ESLint rules
  - TypeScript strict mode
  - Pre-commit hooks (Husky)
  - Commit linting

- **CI/CD**
  - GitHub Actions workflows
  - Automated testing
  - Docker builds
  - Environment configurations

---

## Feature Statistics

- **Total Features:** 165+
- **Feature Modules:** 40+
- **User-Facing Pages:** 85+
- **Admin Pages:** 18+
- **API Services:** 34+
- **Shared Components:** 135+
- **Supported Platforms:** Facebook, Instagram, TikTok
- **User Roles:** User, Admin, SuperAdmin

---

## Notes

- All features marked with routes follow Next.js App Router conventions
- Real-time features use SignalR WebSocket connections
- AI features leverage streaming responses and agent progress tracking
- Social media integrations use OAuth 2.0 flows
- Payment processing uses Stripe Checkout
- Image editing uses Konva.js canvas rendering
- Analytics use Recharts for data visualization
- Forms use React Hook Form with Zod validation
- State management uses TanStack React Query v5 for server state

---

*This document is comprehensive and covers all features present in the Aisha Amplifier codebase as of the last update date. For detailed implementation information, refer to the specific feature module in the `features/` directory.*
