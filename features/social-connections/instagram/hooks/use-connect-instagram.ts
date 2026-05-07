"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { connectInstagramToBrand } from "../services/instagram-accounts.service";
import { ConnectInstagramRequest, ConnectInstagramResponse } from "../types";

export const useConnectInstagram = () => {
  const queryClient = useQueryClient();

  return useMutation<ConnectInstagramResponse, Error, ConnectInstagramRequest>({
    mutationFn: connectInstagramToBrand,
    onSuccess: (data, variables) => {
      toast.success(data.message || "Instagram account connected to brand");
      queryClient.invalidateQueries({ queryKey: ["instagram-direct-accounts"] });
      queryClient.invalidateQueries({ queryKey: ["instagram-accounts-by-brand"] });
      queryClient.invalidateQueries({ queryKey: ["instagram-all-accounts"] });
      queryClient.invalidateQueries({ queryKey: ["facebook-all-connected-pages"] });
      queryClient.invalidateQueries({ queryKey: ["facebook-all-pages"] });
      if (variables.brandId) {
        queryClient.invalidateQueries({ queryKey: ["brand", variables.brandId, "connected-pages"] });
      }
      queryClient.invalidateQueries({ queryKey: ["automationStatus"] });
    },
    onError: (error) => {
      toast.error(error.message || "Failed to connect Instagram account to brand");
    },
  });
};
