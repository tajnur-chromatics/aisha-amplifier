"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { disconnectInstagramFromBrand } from "../services/instagram-accounts.service";
import type { DisconnectInstagramRequest } from "../types";

export const useDisconnectInstagram = () => {
  const queryClient = useQueryClient();

  return useMutation<void, Error, DisconnectInstagramRequest>({
    mutationFn: disconnectInstagramFromBrand,
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["instagram-direct-accounts"] });
      queryClient.invalidateQueries({ queryKey: ["instagram-accounts-by-brand"] });
      queryClient.invalidateQueries({ queryKey: ["instagram-all-accounts"] });
      queryClient.invalidateQueries({ queryKey: ["brand", variables.brandId, "connected-pages"] });
    },
    onError: (error) => {
      toast.error(error.message || "Failed to disconnect Instagram account");
    },
  });
};
