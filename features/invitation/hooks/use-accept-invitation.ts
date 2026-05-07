"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { format } from "date-fns";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Role } from "@/constants/auth";
import { APP_ROUTES } from "@/constants/navigation/paths";
import { useAuth } from "@/context/auth/auth-context";
import { LoginApiResponse, LoginResponse } from "@/features/auth/login/types";
import { api } from "@/services/api";
import { AuthUser } from "@/types/auth";
import { ManageAuthToken } from "@/utils/auth/manage-auth-token";
import { acceptInvitation } from "../services/invitation.service";
import { AcceptInvitationErrorResponse, AcceptInvitationResponse, UserInvitation } from "../types/invitation.types";
import { splitFullName } from "../utils/split-full-name";
import { AcceptInvitationFormValues, acceptInvitationSchema } from "../validation/accept-invitation.schema";

export const useAcceptInvitation = (token: string, invitation: UserInvitation) => {
  const router = useRouter();
  const { setUser } = useAuth();
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Split full name to autofill firstName and lastName
  const { firstName, lastName } = splitFullName(invitation.fullName);

  const form = useForm<AcceptInvitationFormValues>({
    resolver: zodResolver(acceptInvitationSchema),
    defaultValues: {
      firstName,
      lastName,
      // phone: "",
      dob: undefined,
      gender: undefined,
      country: "",
      password: "",
      confirmPassword: "",
      acceptTerms: false,
    },
  });

  // Silent login after invitation acceptance
  const handleAutomaticLogin = async (email: string, password: string) => {
    setIsLoggingIn(true);
    try {
      const loginResponse = await api.post<LoginApiResponse>("/account/login", {
        username: email,
        password: password,
      });

      const loginData = loginResponse.data;

      // Check for 2FA requirement - cannot auto-login
      if ("requiresTwoFactor" in loginData && loginData.requiresTwoFactor) {
        toast.success("Account created! Please complete login with 2FA.");
        router.push(APP_ROUTES.login.path);
        return;
      }

      const response = loginData as LoginResponse;

      // Store JWT token
      ManageAuthToken.storeToken(response.token);

      // Set auth state
      const user: AuthUser = {
        id: undefined,
        username: response.username,
        name: response.name,
        email: response.username,
        role: response.role as Role,
        manageOrganization: false, // Will be updated when current user is fetched
      };

      if (setUser) {
        setUser(user);
      }

      toast.success("Account created successfully!");
      router.push("/onboarding/welcome");
    } catch (error) {
      // Silent login failed - fall back to login redirect with autofill
      console.error("Silent login failed:", error);

      toast.success("Account created! Please login to continue.");
      router.push(`${APP_ROUTES.login.path}?email=${encodeURIComponent(email)}`);
    } finally {
      setIsLoggingIn(false);
    }
  };

  const mutation = useMutation<AcceptInvitationResponse, AcceptInvitationErrorResponse, AcceptInvitationFormValues>({
    mutationFn: async (data) => {
      // Transform form data to API payload format (exclude acceptTerms and confirmPassword)

      const { confirmPassword: _confirmPassword, dob, acceptTerms: _acceptTerms, ...formData } = data;

      const apiPayload = {
        token,
        ...formData,
        dob: `${format(dob, "yyyy-MM-dd'T'HH:mm:ss")}Z`,
      };

      return await acceptInvitation(apiPayload);
    },
    onSuccess: () => {
      const email = invitation.email;
      const password = form.getValues("password");

      // Clear password from form immediately for security
      form.setValue("password", "");
      form.setValue("confirmPassword", "");

      // Attempt silent login
      handleAutomaticLogin(email, password);
    },
    onError: (error) => {
      // Handle field-specific errors
      if (error.errors) {
        if (error.errors.token) {
          toast.error(error.errors.token[0]);
        }
        // Note: API might return errors for firstName, lastName, phone, dob, gender, country, password
        // The error structure should match SignupErrorResponse pattern
        // For now, we'll show a generic error if there are field errors but no specific mapping
      } else {
        const errorMessage = error?.message || "Failed to accept invitation. Please try again.";
        toast.error(errorMessage);
      }
    },
  });

  const onSubmit = (values: AcceptInvitationFormValues) => {
    mutation.mutate(values);
  };

  return {
    form,
    onSubmit,
    isLoading: mutation.isPending,
    isLoggingIn,
    error: mutation.error,
  };
};
