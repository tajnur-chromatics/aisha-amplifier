"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import posthog from "posthog-js";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Role } from "@/constants/auth";
import { APP_ROUTES } from "@/constants/navigation/paths";
import { useAuth } from "@/context/auth/auth-context";
import {
  DEFAULT_ONBOARDING_ROUTE,
  ONBOARDING_COMPLETED_STEP,
  ONBOARDING_STEP_ROUTE_MAP,
} from "@/features/onboarding/config/onboarding-config";
import { api } from "@/services/api";
import { AuthUser } from "@/types/auth";
import { ManageAuthToken } from "@/utils/auth/manage-auth-token";
import { extractLoginErrorData, getErrorMessage, hasRequiresTwoFactor } from "@/utils/error";
import { LoginApiResponse, LoginErrorResponse, LoginRequest, LoginResponse, LoginTwoFactorResponse } from "../types";
import { LoginFormValues, loginSchema } from "../validation";

export const useLogin = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setUser: setAuthDetails } = useAuth();

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  // Autofill email from invitation acceptance query param
  useEffect(() => {
    const email = searchParams.get("email");
    if (email) {
      form.setValue("email", email);
      toast.info("Email autofilled. Please enter your password to login.");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Only run on mount

  const mutation = useMutation<LoginApiResponse, LoginErrorResponse, LoginRequest>({
    mutationFn: async (data) => {
      const payload = { username: data.username, password: data.password };
      const response = await api.post<LoginApiResponse>("/account/login", payload);
      return response.data;
    },
    onSuccess: (data) => {
      // Check if 2FA is required
      if ("requiresTwoFactor" in data && data.requiresTwoFactor) {
        const twoFactorResponse = data as LoginTwoFactorResponse;

        // Encode email for URL parameter
        const encodedEmail = btoa(form.getValues("email"));

        // Redirect to OTP verification page
        router.push(`/verify-otp?email=${encodedEmail}`);
        toast.info(twoFactorResponse.message || "Two-factor authentication code sent. Please verify.");
        return;
      }

      // Handle regular login response
      const loginResponse = data as LoginResponse;
      // Store the JWT token
      ManageAuthToken.storeToken(loginResponse.token);

      // Create user object for auth context
      const user: AuthUser = {
        id: undefined, // Not provided in response
        username: loginResponse.username,
        name: loginResponse.name,
        email: loginResponse.username, // Username is the email
        role: loginResponse.role as Role,
        userType: loginResponse.userType,
        manageOrganization: false, // Will be updated when current user is fetched
      };

      if (setAuthDetails) {
        setAuthDetails(user);
      }

      // Role-based redirect
      let redirectPath: string;
      if (user.role === "Admin" || user.role === "superadmin") {
        redirectPath = "/admin/dashboard";
      } else if (loginResponse.onboardingStep < ONBOARDING_COMPLETED_STEP) {
        redirectPath = ONBOARDING_STEP_ROUTE_MAP[loginResponse.onboardingStep] ?? DEFAULT_ONBOARDING_ROUTE;
      } else {
        redirectPath = APP_ROUTES.dashboard.path;
      }

      posthog.identify(loginResponse.username, {
        email: loginResponse.username,
        name: loginResponse.name,
        role: loginResponse.role,
      });
      posthog.capture("user_logged_in", {
        email: loginResponse.username,
        role: loginResponse.role,
        user_type: loginResponse.userType,
      });

      router.push(redirectPath);
      toast.success("Login successful!");
    },
    onError: (error) => {
      // Check if this is an active OTP error (400 with requiresTwoFactor)
      if (hasRequiresTwoFactor(error)) {
        const errorData = extractLoginErrorData(error);

        // Encode email for URL parameter
        const encodedEmail = btoa(form.getValues("email"));

        // Redirect to OTP verification page
        router.push(`/verify-otp?email=${encodedEmail}`);
        toast.info(errorData?.message || "An existing OTP is active. Please verify.");
        return;
      }

      // Handle regular errors - check if it's a structured error response
      const errorData = extractLoginErrorData(error);

      if (errorData?.errors) {
        // Handle username field errors (map to email field in form)
        if (errorData.errors.username || errorData.errors.email) {
          form.setError("email", {
            type: "manual",
            message: errorData.errors.username?.[0] || errorData.errors.email?.[0] || "",
          });
        }
        if (errorData.errors.password) {
          form.setError("password", {
            type: "manual",
            message: errorData.errors.password[0],
          });
        }
      } else {
        // Fallback to error message
        const message = errorData?.message || getErrorMessage(error) || "An unexpected error occurred.";
        toast.error(message);
      }
    },
  });

  const onSubmit = (values: LoginFormValues) => {
    // Map form values to LoginRequest format
    const loginRequest: LoginRequest = {
      username: values.email, // Email field value goes to username field
      password: values.password,
    };
    mutation.mutate(loginRequest);
  };

  return {
    form,
    onSubmit,
    isLoading: mutation.isPending,
    error: mutation.error,
  };
};
