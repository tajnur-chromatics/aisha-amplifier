import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { submitContactMessage } from "../services/contact.service";
import { ContactFormData } from "../types/contact.types";

export const useSubmitContact = () => {
  return useMutation({
    mutationFn: (data: ContactFormData) => submitContactMessage(data),
    onSuccess: (response) => {
      toast.success(response.message || "Message sent! We'll get back to you soon.");
    },
    onError: (error: any) => {
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to send message. Please try again.";
      toast.error(errorMessage);
    },
  });
};
