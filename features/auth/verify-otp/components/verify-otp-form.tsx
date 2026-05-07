"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { useVerifyOtp } from "../hooks/use-verify-otp";
import { Loader2, AlertTriangle } from "lucide-react";
import { Alert, AlertTitle } from "@/components/ui/alert";
import Link from "next/link";
import { APP_ROUTES } from "@/constants/navigation/paths";
import { getErrorMessage } from "@/utils/error";

export function VerifyOtpFormComponent() {
  const {
    form,
    onSubmit,
    isLoading,
    error,
    handleResendOtp,
    isResendingOtp,
    resendOtpError,
    email,
  } = useVerifyOtp();

  if (!email && !isLoading) {
    // Only show if not loading and email is definitively not found
    return (
      <Card className="w-full max-w-lg">
        <CardHeader>
          <CardTitle className="flex items-center text-xl">
            <AlertTriangle className="mr-2 h-6 w-6 text-destructive" />
            Error: Email Not Found
          </CardTitle>
          <CardDescription>
            We couldn't find the email address for OTP verification. Please try
            the signup or login process again.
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

  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle className="text-2xl">Verify Your Email</CardTitle>
        <CardDescription>
          We've sent a 5-digit code to{" "}
          {email ? <strong>{email}</strong> : "your email address"}. Please
          enter it below to verify your account.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-6">
        <Form {...form}>
          {error && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>
                {getErrorMessage(error) || "An unexpected error occurred."}
              </AlertTitle>
            </Alert>
          )}
          <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4">
            <FormField
              control={form.control}
              name="otp"
              render={({ field }) => (
                <FormItem className="grid gap-2 items-center justify-center">
                  <FormLabel htmlFor="otp" className="sr-only">
                    One-Time Password
                  </FormLabel>
                  <FormControl>
                    <InputOTP maxLength={5} {...field} id="otp">
                      <InputOTPGroup>
                        <InputOTPSlot index={0} />
                        <InputOTPSlot index={1} />
                        <InputOTPSlot index={2} />
                        <InputOTPSlot index={3} />
                        <InputOTPSlot index={4} />
                      </InputOTPGroup>
                    </InputOTP>
                  </FormControl>
                  <FormMessage className="text-center" />
                </FormItem>
              )}
            />
            <Button
              type="submit"
              className="w-full"
              disabled={isLoading || isResendingOtp}
            >
              {isLoading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                "Verify Code"
              )}
            </Button>
          </form>
        </Form>
      </CardContent>
      <CardFooter className="flex flex-col gap-4">
        <div className="text-center text-sm hidden">
          Didn't receive a code?{" "}
          <Button
            variant="link"
            className="p-0 h-auto"
            onClick={handleResendOtp}
            disabled={isResendingOtp || isLoading}
          >
            {isResendingOtp ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Resending...
              </>
            ) : (
              "Resend Code"
            )}
          </Button>
        </div>
        {resendOtpError && (
          <Alert variant="destructive" className="mt-2">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>
              {resendOtpError.message || "Failed to resend OTP."}
            </AlertTitle>
          </Alert>
        )}
        <div className="mt-2 text-center text-sm">
          Entered the wrong email?{" "}
          <Link href={APP_ROUTES.login.path} className="underline">
            Go back to Login
          </Link>
        </div>
      </CardFooter>
    </Card>
  );
}

export function VerifyOtpForm() {
  // No Suspense needed here if email is read from sessionStorage directly in the hook
  // and the component handles the loading/error state for email retrieval.
  return <VerifyOtpFormComponent />;
}
