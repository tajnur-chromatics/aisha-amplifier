"use client";

import { TriangleAlertIcon } from "lucide-react";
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
import { PasswordInput } from "@/components/ui/password-input";
import { APP_ROUTES } from "@/constants/navigation/paths";
import { getErrorMessage } from "@/utils/error";
import { useLogin } from "../hooks/use-login";
import { useSignupSystem } from "../hooks/use-signup-system";

export default function LoginPage() {
  const { form, onSubmit, isLoading, error } = useLogin();
  const { data, isLoading: isSignupSystemLoading } = useSignupSystem();
  const errorMessage = getErrorMessage(error);
  const formRef = useRef<HTMLFormElement>(null);
  return (
    <div className="flex items-center justify-center py-4 sm:py-12 px-4 h-[calc(100vh-var(--auth-header-height))]">
      <AuthCard className="w-full max-w-lg">
        <AuthCardHeader>
          <AuthCardTitle className="l">Login</AuthCardTitle>
          <AuthCardDescription className="text-secondary-foreground">
            Enter your email and password to sign in to your account.
          </AuthCardDescription>
        </AuthCardHeader>
        <AuthCardContent className="grid gap-4">
          <Form {...form}>
            {error && (
              <Alert variant={"destructive"}>
                <AlertTitle className="flex items-center gap-2">
                  <TriangleAlertIcon className="h-4 w-4" />
                  {errorMessage}
                </AlertTitle>
                <AlertDescription>{error?.errors?.email?.[0] || error?.errors?.password?.[0]}</AlertDescription>
              </Alert>
            )}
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
                      <Input id="email" type="email" placeholder="m@example.com" autoComplete="email" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem className="grid gap-2">
                    <div className="flex items-center">
                      <FormLabel htmlFor="password">Password</FormLabel>
                      <Link href={APP_ROUTES.forgotPassword.path} className="ml-auto inline-block text-sm underline">
                        Forgot your password?
                      </Link>
                    </div>
                    <FormControl>
                      <PasswordInput
                        id="password"
                        placeholder="Enter your password"
                        autoComplete="current-password"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full mt-4 rounded-full" disabled={isLoading}>
                {isLoading ? "Logging in..." : "Login"}
              </Button>
            </form>
          </Form>
        </AuthCardContent>
        {!isSignupSystemLoading && data !== "invite" && (
          <AuthCardFooter className="flex flex-col gap-4 px-4 sm:px-6">
            <div className="text-center text-sm my-2">
              Don&apos;t have an account?{" "}
              <Link href={APP_ROUTES.register.path} className="text-info font-semibold">
                Sign up
              </Link>
            </div>
          </AuthCardFooter>
        )}
      </AuthCard>
    </div>
  );
}
