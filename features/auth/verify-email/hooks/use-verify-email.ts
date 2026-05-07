"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { toast } from "sonner";
import { api } from "@/services/api";
import { APP_ROUTES } from "@/constants/navigation/paths";
import { VerifyEmailResponse, VerifyEmailErrorResponse, VerifyEmailRequest } from "../types";

export const useVerifyEmail = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const mutation = useMutation<
    VerifyEmailResponse,
    VerifyEmailErrorResponse,
    VerifyEmailRequest
  >({
    mutationFn: async (data) => {
      const response = await api.post<VerifyEmailResponse>(
        "/account/verify-email",
        data
      );
      return response.data;
    },
    onSuccess: (data) => {
      toast.success(
        data.message || "Email verified successfully! Redirecting to login..."
      );
      // Redirect to login page after successful verification
      setTimeout(() => {
        router.push(APP_ROUTES.login.path);
      }, 2000);
    },
    onError: (error) => {
      const errorMessage =
        error.errors?.general?.[0] ||
        error.errors?.uniqueCode?.[0] ||
        error.message ||
        "Email verification failed. The link might be invalid or expired.";
      toast.error(errorMessage);
    },
  });

  // Automatically verify when token is available
  useEffect(() => {
    if (token && !mutation.isPending && !mutation.isSuccess && !mutation.isError) {
      mutation.mutate({ uniqueCode: token });
    }
  }, [token, mutation]);

  return {
    isLoading: mutation.isPending,
    isError: mutation.isError,
    error: mutation.error,
    isSuccess: mutation.isSuccess,
    token,
    retry: () => {
      if (token) {
        mutation.mutate({ uniqueCode: token });
      }
    },
  };
};
