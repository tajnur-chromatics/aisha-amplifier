import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { format } from "date-fns";
import { useRouter } from "next/navigation";
import posthog from "posthog-js";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { APP_ROUTES } from "@/constants/navigation/paths";
import { api } from "@/services/api";
import { SignupErrorResponse, SignupResponse } from "../types";
import { SignupFormValues, signupSchema } from "../validation";

export const useSignup = () => {
  const router = useRouter();

  const form = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      // phone: "",
      dob: undefined,
      gender: undefined,
      country: "",
      password: "",
      confirmPassword: "",
      acceptTerms: false,
    },
  });

  const mutation = useMutation<SignupResponse, SignupErrorResponse, SignupFormValues>({
    mutationFn: async (data) => {
      // Transform form data to API payload format
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { confirmPassword, dob, ...formData } = data as SignupFormValues;

      const apiPayload = {
        ...formData,
        dob: `${format(dob, "yyyy-MM-dd'T'HH:mm:ss")}Z`,
      };

      const response = await api.post<SignupResponse>("/account/register", apiPayload);
      return response.data;
    },
    onSuccess: (data, variables) => {
      posthog.capture("user_signed_up", {
        email: variables.email,
        country: variables.country,
        gender: variables.gender,
      });
      toast.success(data.message || "Registration successful! Please check your email to verify your account.");
      // Optionally, redirect to login or a specific page after a delay
      setTimeout(() => {
        router.push(APP_ROUTES.login.path);
      }, 2000);
    },
    onError: (error) => {
      if (error.errors) {
        if (error.errors.firstName) {
          form.setError("firstName", {
            type: "manual",
            message: error.errors.firstName[0],
          });
        }
        if (error.errors.lastName) {
          form.setError("lastName", {
            type: "manual",
            message: error.errors.lastName[0],
          });
        }
        if (error.errors.email) {
          form.setError("email", {
            type: "manual",
            message: error.errors.email[0],
          });
        }
        // if (error.errors.phone) {
        //   form.setError("phone", {
        //     type: "manual",
        //     message: error.errors.phone[0],
        //   });
        // }
        if (error.errors.dob) {
          form.setError("dob", {
            type: "manual",
            message: error.errors.dob[0],
          });
        }
        if (error.errors.gender) {
          form.setError("gender", {
            type: "manual",
            message: error.errors.gender[0],
          });
        }
        if (error.errors.country) {
          form.setError("country", {
            type: "manual",
            message: error.errors.country[0],
          });
        }
        if (error.errors.password) {
          form.setError("password", {
            type: "manual",
            message: error.errors.password[0],
          });
        }
      } else {
        toast.error(error.message || "An unexpected error occurred during registration.");
      }
    },
  });

  const onSubmit = (values: SignupFormValues) => {
    mutation.mutate(values);
  };

  return {
    form,
    onSubmit,
    isLoading: mutation.isPending,
    error: mutation.error,
  };
};
