import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { collectTikTokData } from "../../data-collection/services/user-data-collection.service";
import { DataCollectionRequest } from "../../data-collection/types";

export const useCollectTikTokData = () => {
  return useMutation({
    mutationFn: (request: DataCollectionRequest) => collectTikTokData(request),
    onSuccess: (data) => {
      if (data.isSuccess) {
        toast.success(data.message || "TikTok data collected successfully");
      } else {
        toast.error("Failed to collect TikTok data");
      }
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message ||
        error?.message ||
        "Failed to collect TikTok data"
      );
    },
  });
};
