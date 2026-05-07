"use client";

import { AlertTriangle, CheckCircle2, Loader2 } from "lucide-react";
import Link from "next/link";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { APP_ROUTES } from "@/constants/navigation/paths";
import { useVerifyEmail } from "../hooks/use-verify-email";

export function VerifyEmailCardComponent() {
  const { isLoading, isError, error, isSuccess, token, retry } = useVerifyEmail();

  if (!token) {
    return (
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="flex items-center text-xl">
            <AlertTriangle className="mr-2 h-6 w-6 text-destructive" />
            Invalid Verification Link
          </CardTitle>
          <CardDescription>
            The verification link is incomplete. Please ensure you have the correct token from your email.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild className="w-full">
            <Link href={APP_ROUTES.login.path}>Go to Login</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (isLoading) {
    return (
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-xl">Verifying Email</CardTitle>
          <CardDescription>Please wait while we verify your email address.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center space-y-4 py-8">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
          <p>Verifying...</p>
        </CardContent>
      </Card>
    );
  }

  if (isError) {
    return (
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="flex items-center text-xl">
            <AlertTriangle className="mr-2 h-6 w-6 text-destructive" />
            Verification Failed
          </CardTitle>
          <CardDescription>
            {error?.errors?.general?.[0] ||
              error?.message ||
              "Could not verify your email. The link may be invalid or expired."}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col space-y-4">
          <Button className="w-full" onClick={retry}>
            Retry
          </Button>
          <Button asChild className="w-full" variant="secondary">
            <Link href={APP_ROUTES.login.path}>Go to Login</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (isSuccess) {
    return (
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="flex items-center text-xl">
            <CheckCircle2 className="mr-2 h-6 w-6 text-green-500" />
            Email Verified!
          </CardTitle>
          <CardDescription>
            Your email has been successfully verified. Redirecting you to the login page...
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center space-y-4 py-8">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
          <p>Redirecting...</p>
        </CardContent>
      </Card>
    );
  }

  return null; // Should not be reached if logic is correct
}

export function VerifyEmailCard() {
  return (
    <React.Suspense
      fallback={
        <div className="flex items-center justify-center py-12 h-[calc(100vh-var(--auth-header-height))]">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle className="text-xl">Loading Verification</CardTitle>
              <CardDescription>Please wait while we prepare the verification page.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center justify-center space-y-4 py-8">
              <Loader2 className="h-12 w-12 animate-spin text-primary" />
              <p>Loading...</p>
            </CardContent>
          </Card>
        </div>
      }
    >
      <VerifyEmailCardComponent />
    </React.Suspense>
  );
}
