import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { forgotPasswordSchema, ForgotPasswordFormValues } from "../validation";
import {
  ForgotPasswordRequest,
  ForgotPasswordResponse,
  ForgotPasswordErrorResponse,
} from "../types";
import { api } from "@/services/api";
import { toast } from "sonner";

export const useForgotPassword = () => {
  const form = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: "",
    },
  });

  const mutation = useMutation<
    ForgotPasswordResponse,
    ForgotPasswordErrorResponse,
    ForgotPasswordRequest
  >({
    mutationFn: async (data) => {
      const response = await api.post<string | ForgotPasswordResponse>(
        "/account/forgot-password",
        data
      );
      
      // Handle plain text response
      if (typeof response.data === 'string') {
        return { message: response.data };
      }
      
      return response.data;
    },
    onSuccess: (data) => {
      // Don't show toast here, let the UI component handle the message display
      const successMessage = data.message || "Password Reset Instructions Sent to your email.";
      toast.success(successMessage);
      // Don't reset form - let the UI show success state
    },
    onError: (error) => {
      // Handle specific error cases
      if (error.message?.includes("existing Verification Link is already active")) {
        // Show error message but don't disable form - user can try again later
        toast.error("An existing Verification Link is already active. Please use it or try again after it expires.");
      } else if (error.errors && error.errors.email) {
        form.setError("email", {
          type: "manual",
          message: error.errors.email[0],
        });
      } else {
        toast.error(
          error.message || "An unexpected error occurred. Please try again."
        );
      }
    },
  });

  const onSubmit = (values: ForgotPasswordFormValues) => {
    mutation.mutate(values);
  };

  return {
    form,
    onSubmit,
    isLoading: mutation.isPending,
    error: mutation.error, // Pass the error object for UI display
    isSuccess: mutation.isSuccess, // Pass success state for UI changes if needed
  };
};
