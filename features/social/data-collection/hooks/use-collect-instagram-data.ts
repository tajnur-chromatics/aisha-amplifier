import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { collectInstagramData } from "../services/user-data-collection.service";
import { DataCollectionRequest } from "../types";

export const useCollectInstagramData = () => {
  return useMutation({
    mutationFn: (request: DataCollectionRequest) => collectInstagramData(request),
    onSuccess: (data) => {
      if (data.isSuccess) {
        toast.success(data.message || "Instagram data collected successfully");
      } else {
        toast.error("Failed to collect Instagram data");
      }
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message || 
        error?.message || 
        "Failed to collect Instagram data"
      );
    },
  });
};