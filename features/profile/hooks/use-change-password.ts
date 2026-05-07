"use client";

import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { api } from "@/services/api";
import {
  PasswordChangeRequest,
  PasswordChangeResponse,
  ProfileErrorResponse
} from "@/features/profile/types";
import {
  passwordChangeSchema,
  PasswordChangeFormValues
} from "@/features/profile/validation";

export const useChangePassword = () => {
  const form = useForm<PasswordChangeFormValues>({
    resolver: zodResolver(passwordChangeSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const mutation = useMutation<
    PasswordChangeResponse,
    ProfileErrorResponse,
    PasswordChangeRequest
  >({
    mutationFn: async (data) => {
      const response = await api.post<PasswordChangeResponse>(
        "/account/update-password",
        data
      );
      return response.data;
    },
    onSuccess: () => {
      toast.success("Password changed successfully");
      form.reset();
    },
    onError: (error: any) => {
      const errorMessage =
        error.response?.data?.message ||
        error.response?.data?.errors?.Password?.[0] ||
        error.response?.data?.errors?.CurrentPassword?.[0] ||
        error.response?.data?.errors?.NewPassword?.[0] ||
        "Failed to change password. Please try again.";

      toast.error(errorMessage);

      // Set form errors if specific field errors exist
      if (error.response?.data?.errors?.CurrentPassword) {
        form.setError("currentPassword", {
          type: "manual",
          message: error.response.data.errors.CurrentPassword[0],
        });
      }
      if (error.response?.data?.errors?.NewPassword) {
        form.setError("newPassword", {
          type: "manual",
          message: error.response.data.errors.NewPassword[0],
        });
      }
    },
  });

  const onSubmit = (values: PasswordChangeFormValues) => {
    const request: PasswordChangeRequest = {
      currentPassword: values.currentPassword,
      newPassword: values.newPassword,
    };
    mutation.mutate(request);
  };

  return {
    form,
    onSubmit,
    isChanging: mutation.isPending,
    error: mutation.error,
  };
};