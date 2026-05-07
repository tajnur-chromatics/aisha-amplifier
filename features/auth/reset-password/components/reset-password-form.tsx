"use client";

import { Loader2, TriangleAlertIcon } from "lucide-react";
import Link from "next/link";
import * as React from "react";
import {
  AuthCard,
  AuthCardContent,
  AuthCardDescription,
  AuthCardFooter,
  AuthCardHeader,
  AuthCardTitle,
} from "@/components/auth/auth-card";
import { Alert, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { PasswordInput } from "@/components/ui/password-input";
import { APP_ROUTES } from "@/constants/navigation/paths";
import { extractErrorData, getErrorMessage } from "@/utils/error";
import { useResetPassword } from "../hooks/use-reset-password";
import { ResetPasswordErrorResponse } from "../types";

export function ResetPasswordFormComponent() {
  const { onSubmit, isLoading, error, initialToken, form } = useResetPassword();

  // Extract error message properly
  const errorData = error ? extractErrorData<ResetPasswordErrorResponse>(error) : null;
  const errorMessage = error ? errorData?.message || getErrorMessage(error) || "Password reset failed" : null;

  // Only check for token (no email required)
  if (!initialToken) {
    return (
      <div className="flex items-center justify-center py-12 h-[calc(100vh-var(--auth-header-height))] w-full">
        <AuthCard className="w-full max-w-lg">
          <AuthCardHeader>
            <AuthCardTitle>Invalid Reset Link</AuthCardTitle>
            <AuthCardDescription>
              The reset password link is invalid or has expired. Please request a new one.
            </AuthCardDescription>
          </AuthCardHeader>
          <AuthCardContent>
            <Link href={APP_ROUTES.forgotPassword.path}>
              <Button className="rounded-full w-full">Request New Link</Button>
            </Link>
          </AuthCardContent>
        </AuthCard>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center py-12 h-[calc(100vh-var(--auth-header-height))] w-full">
      <AuthCard className="w-full max-w-lg">
        <AuthCardHeader>
          <AuthCardTitle>Reset Password</AuthCardTitle>
          <AuthCardDescription>Enter your new password to reset your account access.</AuthCardDescription>
        </AuthCardHeader>
        <AuthCardContent className="grid gap-4">
          <Form {...form}>
            {!!error && errorMessage && (
              <Alert variant={"destructive"}>
                <AlertTitle className="flex items-center gap-2">
                  <TriangleAlertIcon className="h-4 w-4" />
                  {errorMessage}
                </AlertTitle>
              </Alert>
            )}
            <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4">
              <FormField
                control={form.control}
                name="newPassword"
                render={({ field }) => (
                  <FormItem className="grid gap-2">
                    <FormLabel htmlFor="newPassword">New Password</FormLabel>
                    <FormControl>
                      <PasswordInput id="newPassword" placeholder="Choose a Password" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="confirmPassword"
                render={({ field }) => (
                  <FormItem className="grid gap-2">
                    <FormLabel htmlFor="confirmPassword">Confirm New Password</FormLabel>
                    <FormControl>
                      <PasswordInput id="confirmPassword" placeholder="Re-type Password" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full rounded-full mt-4" disabled={isLoading}>
                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Reset Password"}
              </Button>
            </form>
          </Form>
        </AuthCardContent>
        <AuthCardFooter>
          <div className="text-center text-sm w-full">
            Remember your password?{" "}
            <Link href={APP_ROUTES.login.path} className="text-info font-semibold">
              Login
            </Link>
          </div>
        </AuthCardFooter>
      </AuthCard>
    </div>
  );
}

export function ResetPasswordForm() {
  return (
    <React.Suspense
      fallback={
        <div className="flex justify-center items-center h-screen">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      }
    >
      <ResetPasswordFormComponent />
    </React.Suspense>
  );
}
