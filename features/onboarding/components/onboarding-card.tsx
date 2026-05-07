import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * OnboardingCard component with modern frosted glass effect for onboarding pages
 * Features backdrop blur, enhanced shadows, and translucent background
 * Based on mobile app design specifications with:
 * - backdrop-filter: blur(100px)
 * - background: rgba(248, 246, 242, 0.1)
 * - border-radius: 24px
 * - padding: 32px 20px 40px
 * - gap: 32px
 */
function OnboardingCard({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="onboarding-card"
      data-testid="onboarding-card"
      className={cn("w-full max-w-lg p-5 border rounded-xl bg-card",className)}
      {...props}
    />
  );
}

/**
 * OnboardingCardHeader component for onboarding card headers
 * Maintains consistent spacing and layout for onboarding forms
 */
function OnboardingCardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="onboarding-card-header"
      data-testid="onboarding-card-header"
      className={cn("mb-10", className)}
      {...props}
    />
  );
}

/**
 * OnboardingCardTitle component for onboarding card titles
 */
function OnboardingCardTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="onboarding-card-title"
      data-testid="onboarding-card-title"
      className={cn("text-xl sm:text-2xl font-semibold mb-1", className)}
      {...props}
    />
  );
}

/**
 * OnboardingCardDescription component for onboarding card descriptions
 */
function OnboardingCardDescription({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="onboarding-card-description"
      data-testid="onboarding-card-description"
      className={cn("text-muted-foreground text-base", className)}
      {...props}
    />
  );
}

/**
 * OnboardingCardContent component for onboarding card content area
 */
function OnboardingCardContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="onboarding-card-content"
      data-testid="onboarding-card-content"
      className={cn("bg-white/40 dark:bg-white/5 rounded-xl p-4", className)}
      {...props}
    />
  );
}

/**
 * OnboardingCardFooter component for onboarding card footer
 */
function OnboardingCardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="onboarding-card-footer"
      data-testid="onboarding-card-footer"
      className={cn("mt-10",className)}
      {...props}
    />
  );
}

export {
  OnboardingCard,
  OnboardingCardContent,
  OnboardingCardDescription,
  OnboardingCardFooter,
  OnboardingCardHeader,
  OnboardingCardTitle,
};
