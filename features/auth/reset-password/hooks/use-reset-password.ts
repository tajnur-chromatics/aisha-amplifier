import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { resetPasswordSchema, ResetPasswordFormValues } from "../validation";
import {
  ResetPasswordRequest,
  ResetPasswordResponse,
  ResetPasswordErrorResponse,
} from "../types";
import { api } from "@/services/api";
import { toast } from "sonner";
import { useRouter, useSearchParams } from "next/navigation";
import { APP_ROUTES } from "@/constants/navigation/paths";
import { useEffect } from "react";
import { extractErrorData, getErrorMessage } from "@/utils/error";

export const useResetPassword = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const form = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      token: token || "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  useEffect(() => {
    if (token) {
      form.setValue("token", token);
    }
  }, [token, form.setValue, form]);

  const mutation = useMutation<
    ResetPasswordResponse,
    unknown,
    ResetPasswordRequest
  >({
    mutationFn: async (data) => {
      const response = await api.post<string | ResetPasswordResponse>(
        "/account/reset-password",
        data
      );
      
      // Handle plain text response
      if (typeof response.data === 'string') {
        return { message: response.data };
      }
      
      return response.data;
    },
    onSuccess: (data) => {
      const successMessage = data.message || "Password has been successfully reset.";
      toast.success(successMessage);
      form.reset();
      setTimeout(() => {
        router.push(APP_ROUTES.login.path);
      }, 2000);
    },
    onError: (error) => {
      // Extract error data from axios response
      const errorData = extractErrorData<ResetPasswordErrorResponse>(error);

      // Extract error message with proper fallback chain
      const errorMessage =
        errorData?.errors?.uniqueCode?.[0] ||
        errorData?.errors?.newPassword?.[0] ||
        errorData?.message ||
        getErrorMessage(error) ||
        "An unexpected error occurred. Please try again.";

      // Always show toast notification with exact error message from API
      toast.error(errorMessage);

      // Set form field errors if validation errors exist
      if (errorData?.errors) {
        if (errorData.errors.uniqueCode) {
          form.setError("token", {
            type: "manual",
            message: errorData.errors.uniqueCode[0],
          });
        }
        if (errorData.errors.newPassword) {
          form.setError("newPassword", {
            type: "manual",
            message: errorData.errors.newPassword[0],
          });
        }
      }
    },
  });

  const onSubmit = (values: ResetPasswordFormValues) => {
    if (!values.token) {
      toast.error("Missing token. Please use the link from your email.");
      form.setError("token", {
        type: "manual",
        message: "Token is missing from URL.",
      });
      return;
    }

    // Map form values to API request format
    const resetRequest: ResetPasswordRequest = {
      uniqueCode: values.token,
      newPassword: values.newPassword,
    };

    mutation.mutate(resetRequest);
  };

  return {
    form,
    onSubmit,
    isLoading: mutation.isPending,
    error: mutation.error,
    isSuccess: mutation.isSuccess,
    initialToken: token, // Expose for potential UI logic if needed
  };
};
