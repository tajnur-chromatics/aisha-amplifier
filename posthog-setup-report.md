<wizard-report>
# PostHog post-wizard report

The wizard has completed a deep integration of PostHog analytics into Aisha Amplifier. PostHog is initialized via `instrumentation-client.ts` (the recommended approach for Next.js 15.3+), which auto-captures exceptions and runs in the browser before any React code. A reverse proxy was added to `next.config.ts` so all PostHog network traffic flows through `/ingest/*` on the same origin, improving ad-blocker resistance and privacy compliance. Eight business-critical events are now tracked across six files, covering the full user lifecycle from signup through content creation and revenue.

| Event Name | Description | File |
|---|---|---|
| `user_signed_up` | User successfully completes registration | `features/auth/signup/hooks/use-signup.ts` |
| `user_logged_in` | User successfully logs in (also calls `posthog.identify`) | `features/auth/login/hooks/use-login.ts` |
| `brand_created` | User creates a new brand | `features/brand/components/create-brand-dialog.tsx` |
| `post_scheduled` | User successfully schedules a post to social accounts | `features/aisha-scheduler/hooks/use-schedule-submission.ts` |
| `credit_package_checkout_initiated` | User clicks buy/checkout on a credit package | `features/billing/components/package-card.tsx` |
| `payment_succeeded` | User lands on payment success page after purchase | `features/billing/components/payment-success.tsx` |
| `ai_content_generated` | User triggers AI content generation | `features/content-studio/components/generate-with-ai-modal.tsx` |
| `ai_content_used` | User accepts and uses AI-generated content | `features/content-studio/components/generate-with-ai-modal.tsx` |

## Next steps

We've built some insights and a dashboard for you to keep an eye on user behavior, based on the events we just instrumented:

- **Dashboard - Analytics basics:** https://us.posthog.com/project/400865/dashboard/1519256
- **Signup to Post Scheduled Conversion Funnel:** https://us.posthog.com/project/400865/insights/JsEZXFHD
- **New Signups Over Time:** https://us.posthog.com/project/400865/insights/HVxPE3Qy
- **Credit Package Checkout to Payment Success:** https://us.posthog.com/project/400865/insights/IsPrLZBM
- **AI Content Generation vs Usage Rate:** https://us.posthog.com/project/400865/insights/1fISBJQa
- **Posts Scheduled by Platform:** https://us.posthog.com/project/400865/insights/tqo6XdzA

### Agent skill

We've left an agent skill folder in your project at `.claude/skills/integration-nextjs-app-router/`. You can use this context for further agent development when using Claude Code. This will help ensure the model provides the most up-to-date approaches for integrating PostHog.

</wizard-report>
