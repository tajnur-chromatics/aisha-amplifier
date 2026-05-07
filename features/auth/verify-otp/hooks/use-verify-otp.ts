"use client";

import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { api } from "@/services/api";
import { APP_ROUTES } from "@/constants/navigation/paths";
import {
  VerifyOtpRequest,
  VerifyOtpResponse,
  VerifyOtpErrorResponse,
  ResendOtpRequest,
  ResendOtpResponse,
  ResendOtpErrorResponse,
} from "../types";
import { VerifyOtpValidationSchema, VerifyOtpFormData } from "../validation";
import { ManageAuthToken } from "@/utils/auth/manage-auth-token";
import { useAuth } from "@/context/auth/auth-context";
import { extractErrorData, getErrorMessage } from "@/utils/error";
import { Role } from "@/constants/auth";
import { AuthUser } from "@/types/auth";

export const useVerifyOtp = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setUser: setAuthDetails } = useAuth();
  const [email, setEmail] = useState<string | null>(null);

  useEffect(() => {
    // Get email from URL params
    const emailParam = searchParams.get("email");
    if (emailParam) {
      try {
        const decodedEmail = atob(emailParam);
        setEmail(decodedEmail);
      } catch (e) {
        console.error("Failed to decode email from URL", e);
        toast.error(
          "Invalid verification link. Please start the login process again."
        );
        router.push(APP_ROUTES.login.path);
      }
    } else if (!email) {
      // No email parameter found
      toast.error("Email not found. Please start the login process again.");
      router.push(APP_ROUTES.login.path);
    }
  }, [searchParams, router, email]);

  const form = useForm<VerifyOtpFormData>({
    resolver: zodResolver(VerifyOtpValidationSchema),
    defaultValues: {
      otp: "",
    },
  });

  const verifyOtpMutation = useMutation<
    VerifyOtpResponse,
    VerifyOtpErrorResponse,
    VerifyOtpRequest
  >({
    mutationFn: async (data) => {
      const response = await api.post<VerifyOtpResponse>(
        "/Account/verify-otp",
        data
      );
      return response.data;
    },
    onSuccess: (data) => {
      // Store the JWT token
      ManageAuthToken.storeToken(data.token);

      // Create user object for auth context
      const user: AuthUser = {
        id: undefined, // Not provided in response
        username: data.username,
        name: data.name,
        email: data.username, // Username is the email
        role: data.role as Role,
        manageOrganization: false, // Will be updated when current user is fetched
      };

      if (setAuthDetails) {
        setAuthDetails(user);
      }

      // Redirect to dashboard after successful 2FA
      router.push(APP_ROUTES.dashboard.path);
      toast.success("Login Successful!");
    },
    onError: (error) => {
      const errorData = extractErrorData<VerifyOtpErrorResponse>(error);
      const errorMessage =
        errorData?.errors?.otp?.[0] ||
        errorData?.errors?.general?.[0] ||
        errorData?.message ||
        getErrorMessage(error) ||
        "Invalid OTP or an error occurred.";
      form.setError("otp", { type: "manual", message: errorMessage });
      toast.error(errorMessage);
    },
  });

  const resendOtpMutation = useMutation<
    ResendOtpResponse,
    ResendOtpErrorResponse,
    ResendOtpRequest
  >({
    mutationFn: async (data) => {
      const response = await api.post<ResendOtpResponse>(
        "/auth/resend-otp",
        data
      );
      return response.data;
    },
    onSuccess: (data) => {
      toast.success(data.message || "A new OTP has been sent to your email.");
    },
    onError: (error) => {
      const errorData = extractErrorData<ResendOtpErrorResponse>(error);
      const errorMessage =
        errorData?.errors?.email?.[0] ||
        errorData?.errors?.general?.[0] ||
        errorData?.message ||
        getErrorMessage(error) ||
        "Could not resend OTP. Please try again.";
      toast.error(errorMessage);
    },
  });

  const onSubmit = (values: VerifyOtpFormData) => {
    if (!email) {
      toast.error("Email not found. Cannot verify OTP.");
      return;
    }
    verifyOtpMutation.mutate({
      username: email, // Username is the same as email
      email: email,
      otp: values.otp,
    });
  };

  const handleResendOtp = () => {
    if (!email) {
      toast.error("Email not found. Cannot resend OTP.");
      return;
    }
    resendOtpMutation.mutate({ email });
  };

  return {
    form,
    onSubmit,
    isLoading: verifyOtpMutation.isPending,
    error: verifyOtpMutation.error,
    isSuccess: verifyOtpMutation.isSuccess,
    handleResendOtp,
    isResendingOtp: resendOtpMutation.isPending,
    resendOtpError: resendOtpMutation.error,
    email, // Expose email for display purposes if needed
  };
};
