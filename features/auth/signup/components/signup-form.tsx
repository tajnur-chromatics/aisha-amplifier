"use client";

import { TriangleAlertIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { toast } from "sonner";
import GoogleIcon from "@/assets/logos/google-icon";
import {
  AuthCard,
  AuthCardContent,
  AuthCardDescription,
  AuthCardHeader,
  AuthCardTitle,
} from "@/components/auth/auth-card";
import { DatePickerWithInput } from "@/components/common/date-picker-with-input";
import { Alert, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { CountrySelect } from "@/components/ui/country-select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { APP_ROUTES } from "@/constants/navigation/paths";
import { useSignup } from "@/features/auth/signup/hooks/use-signup";
import { getErrorMessage } from "@/utils/error";
import { useSignupSystem } from "../../login/hooks/use-signup-system";

export default function SignupForm() {
  const router = useRouter();
  const { form, onSubmit, isLoading, error } = useSignup();
  const { data, isLoading: isSignUpProcessLoading } = useSignupSystem();
  const errorMessage = getErrorMessage(error);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!isSignUpProcessLoading && data === "invite") {
      router.replace("/login");
    }
  }, [data, isSignUpProcessLoading, router]);

  if (isSignUpProcessLoading)
    return (
      <div className="flex items-center justify-center">
        <span className="mt-10">Checking signup permissions...</span>
      </div>
    );
  if (data === "invite")
    return (
      <div className="flex items-center justify-center">
        <span className="mt-10">Redirecting to login...</span>
      </div>
    );

  return (
    <div className="flex flex-col justify-center py-4 min-h-[calc(100vh-var(--auth-header-height))] overflow-y-auto">
      <AuthCard>
        <AuthCardHeader>
          <AuthCardTitle>Create your account</AuthCardTitle>
          <AuthCardDescription>Create your account to get started.</AuthCardDescription>
          <div>
            <Button
              className="w-full mt-5 bg-white/30 text-primary hover:bg-white/50 "
              onClick={() => toast.info("Features are coming soon.")}
            >
              <GoogleIcon /> Continue with Google
            </Button>
            <div className="my-5 flex items-center text-sm font-light gap-4 text-muted-foreground">
              <div className="flex-1 border-t border-gray-400/70"></div>
              <span className="font-semibold">Or</span>
              <div className="flex-1 border-t border-gray-400/70"></div>
            </div>
          </div>
        </AuthCardHeader>
        <AuthCardContent className="grid gap-4">
          <Form {...form}>
            {error && (
              <Alert variant={"destructive"}>
                <AlertTitle className="flex items-center gap-2 text-sm sm:text-base">
                  <TriangleAlertIcon className="h-4 w-4 sm:h-5 sm:w-5" />
                  {errorMessage}
                </AlertTitle>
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
              className="grid gap-3"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <FormField
                  control={form.control}
                  name="firstName"
                  render={({ field }) => (
                    <FormItem className="grid gap-2">
                      <FormLabel htmlFor="firstName">First Name</FormLabel>
                      <FormControl>
                        <Input id="firstName" placeholder="First Name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="lastName"
                  render={({ field }) => (
                    <FormItem className="grid gap-2">
                      <FormLabel htmlFor="lastName">Last Name</FormLabel>
                      <FormControl>
                        <Input id="lastName" placeholder="Last Name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem className="grid gap-2">
                      <FormLabel htmlFor="email">Email</FormLabel>
                      <FormControl>
                        <Input id="email" type="email" placeholder="m@example.com" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="country"
                  render={({ field }) => (
                    <FormItem className="grid gap-2">
                      <FormLabel htmlFor="country">Country</FormLabel>
                      <FormControl>
                        <CountrySelect
                          value={field.value}
                          onChange={field.onChange}
                          placeholder="Select your country"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <FormField
                  control={form.control}
                  name="dob"
                  render={({ field }) => (
                    <FormItem className="grid gap-2">
                      <FormLabel htmlFor="dob">Date of Birth</FormLabel>
                      <FormControl>
                        <DatePickerWithInput value={field.value} onChange={field.onChange} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="gender"
                  render={({ field }) => (
                    <FormItem className="grid gap-2">
                      <FormLabel htmlFor="gender">Gender</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="w-full bg-white/20">
                            <SelectValue placeholder="Select gender" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Male">Male</SelectItem>
                          <SelectItem value="Female">Female</SelectItem>
                          <SelectItem value="Other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem className="grid gap-2">
                      <FormLabel htmlFor="password">Password</FormLabel>
                      <FormControl>
                        <Input id="password" type="password" placeholder="********" {...field} />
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
                      <FormLabel htmlFor="confirmPassword">Confirm Password</FormLabel>
                      <FormControl>
                        <Input id="confirmPassword" type="password" placeholder="********" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="acceptTerms"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start gap-2 space-y-0 mt-2">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        className="border border-primary mt-0.5"
                      />
                    </FormControl>
                    <div className="leading-none">
                      <FormLabel className="text-sm font-normal cursor-pointer">
                        I accept all{" "}
                        <Link href="/terms-and-condition" className="underline">
                          terms & conditions
                        </Link>
                      </FormLabel>
                      <FormMessage />
                    </div>
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full rounded-full" disabled={isLoading}>
                {isLoading ? "Creating account..." : "Create account"}
              </Button>
            </form>
          </Form>
        </AuthCardContent>
      </AuthCard>
      <div className="mt-5 sm:mt-4 text-left text-sm">
        Already have an account?{" "}
        <Link href={APP_ROUTES.login.path} className="text-info font-semibold">
          Sign in
        </Link>
      </div>
    </div>
  );
}
