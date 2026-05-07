"use client";

import { CheckCircleIcon, TriangleAlertIcon } from "lucide-react";
import Link from "next/link";
import { useRef } from "react";
import {
  AuthCard,
  AuthCardContent,
  AuthCardDescription,
  AuthCardFooter,
  AuthCardHeader,
  AuthCardTitle,
} from "@/components/auth/auth-card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { APP_ROUTES } from "@/constants/navigation/paths";
import { getErrorMessage } from "@/utils/error";
import { useForgotPassword } from "../hooks/use-forgot-password";

export default function ForgotPasswordForm() {
  const { form, onSubmit, isLoading, error, isSuccess } = useForgotPassword();
  const errorMessage = getErrorMessage(error);
  const formRef = useRef<HTMLFormElement>(null);

  return (
    <div className="flex items-center justify-center py-12 h-[calc(100vh-var(--auth-header-height))]">
      <AuthCard className="w-full max-w-lg">
        <AuthCardHeader>
          <AuthCardTitle>Forgot Your Password?</AuthCardTitle>
          <AuthCardDescription>
            No problem. Enter your email address below and we&apos;ll send you a link to reset it.
          </AuthCardDescription>
        </AuthCardHeader>
        <AuthCardContent className="grid gap-4">
          <Form {...form}>
            {error && !isSuccess && (
              <Alert variant={"destructive"}>
                <AlertTitle className="flex items-center gap-2">
                  <TriangleAlertIcon className="h-4 w-4" />
                  {errorMessage}
                </AlertTitle>
                {error?.errors?.email && <AlertDescription>{error.errors.email[0]}</AlertDescription>}
              </Alert>
            )}

            {isSuccess ? (
              // Success state - hide form and show success message with home button
              <div className="space-y-4">
                <Alert className="border-green-200 bg-green-50 text-green-800 dark:bg-green-950 dark:text-green-200 dark:border-green-800">
                  <AlertTitle className="flex items-center gap-2">
                    <CheckCircleIcon className="h-4 w-4" />
                    Request Sent
                  </AlertTitle>
                  <AlertDescription className="text-center dark:text-green-100">
                    Password Reset Instructions Sent to your email.
                  </AlertDescription>
                </Alert>
                <Button asChild className="w-full">
                  <Link href="/">Go to Home Page</Link>
                </Button>
              </div>
            ) : (
              // Normal form state
              <form
                ref={formRef}
                onSubmit={form.handleSubmit((data) => {
                  // Check for validation errors
                  if (Object.keys(form.formState.errors).length > 0 && formRef.current) {
                    const firstErrorField = formRef.current.querySelector('[aria-invalid="true"]');
                    if (firstErrorField) {
                      setTimeout(() => {
                        firstErrorField.scrollIntoView({ behavior: "smooth", block: "center" });
                      }, 100);
                    }
                    return;
                  }
                  onSubmit(data);
                })}
                className="grid gap-4"
              >
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem className="grid gap-2">
                      <FormLabel htmlFor="email">Email</FormLabel>
                      <FormControl>
                        <Input id="email" type="email" placeholder="m@example.com" {...field} disabled={isLoading} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" className="w-full mt-4 rounded-full" disabled={isLoading}>
                  {isLoading ? "Sending Link..." : "Send Reset Link"}
                </Button>
              </form>
            )}
          </Form>
        </AuthCardContent>
        <AuthCardFooter className="flex flex-col gap-4">
          <div className="text-center text-sm">
            Remembered your password?{" "}
            <Link href={APP_ROUTES.login.path} className="text-info font-semibold">
              Sign in
            </Link>
          </div>
        </AuthCardFooter>
      </AuthCard>
    </div>
  );
}
