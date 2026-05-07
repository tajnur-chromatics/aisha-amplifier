import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * AuthCard component with modern frosted glass effect for authentication pages
 * Features backdrop blur, enhanced shadows, and translucent background
 * Based on mobile app design specifications with:
 * - backdrop-filter: blur(100px)
 * - background: rgba(248, 246, 242, 0.1)
 * - border-radius: 24px
 * - padding: 32px 20px 40px
 * - gap: 32px
 */
function AuthCard({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="auth-card"
      data-testid="auth-card"
      className={cn("w-full max-w-3xl p-5 border rounded-xl bg-card",className)}
      {...props}
    />
  );
}

/**
 * AuthCardHeader component for authentication card headers
 * Maintains consistent spacing and layout for auth forms
 */
function AuthCardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="auth-card-header"
      data-testid="auth-card-header"
      className={cn("mb-10", className)}
      {...props}
    />
  );
}

/**
 * AuthCardTitle component for authentication card titles
 */
function AuthCardTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="auth-card-title"
      data-testid="auth-card-title"
      className={cn("text-xl sm:text-2xl font-semibold mb-1", className)}
      {...props}
    />
  );
}

/**
 * AuthCardDescription component for authentication card descriptions
 */
function AuthCardDescription({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="auth-card-description"
      data-testid="auth-card-description"
      className={cn("text-muted-foreground text-sm", className)}
      {...props}
    />
  );
}

/**
 * AuthCardContent component for authentication card content area
 */
function AuthCardContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="auth-card-content"
      data-testid="auth-card-content"
      className={cn(className)}
      {...props}
    />
  );
}

/**
 * AuthCardFooter component for authentication card footer
 */
function AuthCardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="auth-card-footer"
      data-testid="auth-card-footer"
      className={cn("mt-10",className)}
      {...props}
    />
  );
}

export {
  AuthCard,
  AuthCardContent,
  AuthCardDescription,
  AuthCardFooter,
  AuthCardHeader,
  AuthCardTitle,
};
