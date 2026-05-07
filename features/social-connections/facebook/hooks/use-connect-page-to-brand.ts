"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  connectFacebookPage,
  connectInstagramDirectAccount,
  getConnectedPages,
} from "../services/facebook-pages.service";
import { ConnectPageRequest, ConnectPageResponse } from "../types";

const MAX_RETRY_ATTEMPTS = 2;
const RETRY_DELAY_MS = 1500;

/**
 * Verify if a page is actually connected by checking the connected pages list
 */
const verifyConnection = async (pageId: string, userSocialTokenId: number): Promise<boolean> => {
  try {
    const connectedPages = await getConnectedPages(userSocialTokenId);
    return connectedPages.some((page) => page.pageId === pageId);
  } catch (error) {
    console.error("Error verifying connection:", error);
    return false;
  }
};

/**
 * Wait for specified milliseconds
 */
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

interface ConnectPageToBrandParams {
  pageId: string;
  userSocialTokenId: number;
  brandId: number;
}

/**
 * Hook to connect a Facebook page to a specific brand
 * Used in onboarding flow where brandId is required
 */
export const useConnectPageToBrand = () => {
  const queryClient = useQueryClient();

  return useMutation<ConnectPageResponse, Error, ConnectPageToBrandParams>({
    mutationFn: async ({ pageId, userSocialTokenId, brandId }) => {
      const request: ConnectPageRequest = {
        pageId,
        userSocialTokenId,
        brandId,
      };

      try {
        const response = await connectFacebookPage(request);
        return response;
      } catch (error) {
        // Backend may return 400/500 even when page was connected (false negative)
        // Verify actual connection status with retry logic
        for (let attempt = 1; attempt <= MAX_RETRY_ATTEMPTS; attempt++) {
          await wait(RETRY_DELAY_MS);

          const isConnected = await verifyConnection(pageId, userSocialTokenId);

          if (isConnected) {
            return {
              message: "Page connected successfully",
              pageId: pageId,
              pageName: "Connected Page",
            } as ConnectPageResponse;
          }
        }

        throw error;
      }
    },
    onSuccess: (data, variables) => {
      toast.success(`Successfully connected ${data.pageName}!`);

      // Invalidate relevant queries to refresh data
      queryClient.invalidateQueries({
        queryKey: ["facebook-pages", variables.userSocialTokenId],
      });
      queryClient.invalidateQueries({
        queryKey: ["facebook-connected-pages", variables.userSocialTokenId],
      });
      queryClient.invalidateQueries({
        queryKey: ["facebook-all-connected-pages"],
      });
      queryClient.invalidateQueries({
        queryKey: ["facebook-all-pages"],
      });
      queryClient.invalidateQueries({
        queryKey: ["brand-connected-pages", variables.brandId],
      });
      queryClient.invalidateQueries({
        queryKey: ["brand", variables.brandId, "connected-pages"],
      });
      queryClient.invalidateQueries({
        queryKey: ["automationStatus"],
      });
    },
    onError: (error) => {
      toast.error(error.message || "Failed to connect Facebook page");
    },
  });
};

/**
 * Hook to connect a Instagram direct account to a specific brand
 * Used in onboarding flow
 */
export const useConnectInstagramDirectAccountToBrand = () => {
  const queryClient = useQueryClient();

  return useMutation<ConnectPageResponse, Error, ConnectPageToBrandParams>({
    mutationFn: async ({ pageId, userSocialTokenId, brandId }) => {
      const payload: Omit<ConnectPageRequest, "pageId"> = {
        userSocialTokenId,
        brandId,
      };

      try {
        const response = await connectInstagramDirectAccount(payload);
        return response;
      } catch (error) {
        // Backend may return 400/500 even when page was connected (false negative)
        // Verify actual connection status with retry logic
        for (let attempt = 1; attempt <= MAX_RETRY_ATTEMPTS; attempt++) {
          await wait(RETRY_DELAY_MS);

          const isConnected = await verifyConnection(pageId, userSocialTokenId);

          if (isConnected) {
            return {
              message: "Page connected successfully",
              pageId: pageId,
              pageName: "Connected Page",
            } as ConnectPageResponse;
          }
        }

        throw error;
      }
    },
    onSuccess: (_, variables) => {
      toast.success(`Successfully connected!`);

      // Invalidate relevant queries to refresh data
      queryClient.invalidateQueries({
        queryKey: ["facebook-pages", variables.userSocialTokenId],
      });
      queryClient.invalidateQueries({
        queryKey: ["facebook-connected-pages", variables.userSocialTokenId],
      });
      queryClient.invalidateQueries({
        queryKey: ["facebook-all-connected-pages"],
      });
      queryClient.invalidateQueries({
        queryKey: ["facebook-all-pages"],
      });
      queryClient.invalidateQueries({
        queryKey: ["brand-connected-pages", variables.brandId],
      });
      queryClient.invalidateQueries({
        queryKey: ["brand", variables.brandId, "connected-pages"],
      });
      queryClient.invalidateQueries({
        queryKey: ["automationStatus"],
      });
    },
    onError: (error) => {
      toast.error(error.message || "Failed to connect Instagram account");
    },
  });
};
