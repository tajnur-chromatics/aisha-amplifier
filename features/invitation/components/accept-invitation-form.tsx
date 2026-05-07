"use client";

import { CheckCircle, Loader2, TriangleAlertIcon } from "lucide-react";
import Link from "next/link";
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
import { PasswordInput } from "@/components/ui/password-input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { APP_ROUTES } from "@/constants/navigation/paths";
import { getErrorMessage } from "@/utils/error";
import { useAcceptInvitation } from "../hooks/use-accept-invitation";
import { UserInvitation } from "../types/invitation.types";
import { TermsAndConditionsDialog } from "./terms-and-conditions-dialog";

interface AcceptInvitationFormProps {
  token: string;
  invitation: UserInvitation;
  onBack: () => void;
}

export const AcceptInvitationForm = ({ token, invitation }: AcceptInvitationFormProps) => {
  const { form, onSubmit, isLoading, isLoggingIn, error } = useAcceptInvitation(token, invitation);
  const errorMessage = getErrorMessage(error);

  return (
    <div className="flex flex-col justify-center py-4 min-h-[calc(100vh-var(--auth-header-height))] overflow-y-auto">
      <AuthCard>
        <AuthCardHeader>
          <AuthCardTitle>Complete Your Profile</AuthCardTitle>
          <AuthCardDescription>Enter your details to accept the invitation</AuthCardDescription>
          <div>
            <Button className="w-full mt-5" onClick={() => toast.info("Features are coming soon.")}>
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
            <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 items-start gap-3 sm:gap-4">
                <FormField
                  control={form.control}
                  name="firstName"
                  render={({ field }) => (
                    <FormItem className="grid gap-2">
                      <FormLabel htmlFor="firstName" className="data-[error=true]:text-foreground">
                        First Name
                      </FormLabel>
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
                      <FormLabel htmlFor="lastName" className="data-[error=true]:text-foreground">
                        Last Name
                      </FormLabel>
                      <FormControl>
                        <Input id="lastName" placeholder="Last Name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 items-start gap-3 sm:gap-4">
                <FormItem className="grid gap-2">
                  <FormLabel>Email</FormLabel>

                  <FormControl>
                    <Input value={invitation.email} readOnly className="text-muted-foreground cursor-default" />
                  </FormControl>

                  <FormMessage />
                </FormItem>

                <FormField
                  control={form.control}
                  name="country"
                  render={({ field }) => (
                    <FormItem className="grid gap-2">
                      <FormLabel htmlFor="country" className="data-[error=true]:text-foreground">
                        Country
                      </FormLabel>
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
              <div className="grid grid-cols-1 sm:grid-cols-2 items-start gap-3 sm:gap-4">
                <FormField
                  control={form.control}
                  name="dob"
                  render={({ field }) => (
                    <FormItem className="grid gap-2">
                      <FormLabel htmlFor="dob" className="data-[error=true]:text-foreground">
                        Date of Birth
                      </FormLabel>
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
                      <FormLabel htmlFor="gender" className="data-[error=true]:text-foreground">
                        Gender
                      </FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="w-full bg-white/20 cursor-pointer">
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

              <div className="grid grid-cols-1 sm:grid-cols-2 items-start gap-3 sm:gap-4">
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem className="grid gap-2">
                      <FormLabel htmlFor="password" className="data-[error=true]:text-foreground">
                        Password
                      </FormLabel>
                      <FormControl>
                        <PasswordInput id="password" placeholder="Choose a Password" {...field} />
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
                      <FormLabel htmlFor="confirmPassword" className="data-[error=true]:text-foreground">
                        Confirm Password
                      </FormLabel>
                      <FormControl>
                        <PasswordInput id="confirmPassword" placeholder="Re-type Password" {...field} />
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
                        <TermsAndConditionsDialog>
                          <button type="button" className="underline hover:text-primary">
                            terms & conditions
                          </button>
                        </TermsAndConditionsDialog>
                      </FormLabel>
                      <FormMessage />
                    </div>
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full rounded-full" disabled={isLoading || isLoggingIn}>
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Accepting invitation...
                  </>
                ) : isLoggingIn ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Logging you in...
                  </>
                ) : (
                  <>
                    <CheckCircle className="mr-2 h-5 w-5" />
                    Accept Invitation
                  </>
                )}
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
};
