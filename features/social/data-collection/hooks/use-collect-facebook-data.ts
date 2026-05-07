import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { collectFacebookData } from "../services/user-data-collection.service";
import { DataCollectionRequest } from "../types";

export const useCollectFacebookData = () => {
  return useMutation({
    mutationFn: (request: DataCollectionRequest) => collectFacebookData(request),
    onSuccess: (data) => {
      if (data.isSuccess) {
        toast.success(data.message || "Facebook data collected successfully");
      } else {
        toast.error("Failed to collect Facebook data");
      }
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message || 
        error?.message || 
        "Failed to collect Facebook data"
      );
    },
  });
};