import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { trainWithUserData } from "../services/ai-training.service";

export const useTrainAI = () => {
  return useMutation({
    mutationFn: trainWithUserData,
    onSuccess: (data) => {
      if (data.isSuccess) {
        toast.success(data.message || "AI model trained successfully");
      } else {
        toast.error("Failed to train AI model");
      }
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message ||
        error?.message ||
        "Failed to train AI model"
      );
    },
  });
};