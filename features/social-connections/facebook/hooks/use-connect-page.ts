"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { connectFacebookPage, getConnectedPages, getUserSocialTokens } from "../services/facebook-pages.service";
import { ConnectPageRequest, ConnectPageResponse } from "../types";

const MAX_RETRY_ATTEMPTS = 2;
const RETRY_DELAY_MS = 1500;

/**
 * Verify if a page is actually connected by checking the connected pages list
 */
const verifyConnection = async (pageId: string, userSocialTokenId?: number): Promise<boolean> => {
  try {
    // If no userSocialTokenId provided, get all tokens and check all pages
    if (!userSocialTokenId) {
      const tokens = await getUserSocialTokens();
      if (!tokens || tokens.length === 0) return false;

      for (const token of tokens) {
        const connectedPages = await getConnectedPages(token.userSocialTokenId);
        if (connectedPages.some((page) => page.pageId === pageId)) {
          return true;
        }
      }
      return false;
    }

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

/**
 * Hook to connect a specific Facebook page with retry verification logic
 * Handles backend false negatives by verifying actual connection status
 */
export const useConnectPage = () => {
  const queryClient = useQueryClient();

  return useMutation<ConnectPageResponse, Error, { pageId: string; userSocialTokenId: number }>({
    mutationFn: async ({ pageId, userSocialTokenId }) => {
      const request: ConnectPageRequest = {
        pageId,
        userSocialTokenId,
      };

      try {
        // Attempt to connect the page
        const response = await connectFacebookPage(request);
        return response;
      } catch (error) {
        // Backend may return 400/500 even when page was connected (false negative)
        // Verify actual connection status with retry logic
        for (let attempt = 1; attempt <= MAX_RETRY_ATTEMPTS; attempt++) {
          await wait(RETRY_DELAY_MS);

          const isConnected = await verifyConnection(pageId, userSocialTokenId);

          if (isConnected) {
            // Page was actually connected despite error - return success response
            return {
              message: "Page connected successfully",
              pageId: pageId,
              pageName: "Connected Page", // Will be updated via query invalidation
            } as ConnectPageResponse;
          }

          console.log(`Page ${pageId} not found in connected pages (attempt ${attempt})`);
        }

        // After max retries, page is genuinely not connected
        throw error;
      }
    },
    onSuccess: (data) => {
      toast.success(`Successfully connected ${data.pageName}!`);

      // Invalidate relevant queries to refresh data
      queryClient.invalidateQueries({
        queryKey: ["facebook-pages"],
      });
      queryClient.invalidateQueries({
        queryKey: ["facebook-connected-pages"],
      });
    },
    onError: (error) => {
      toast.error(error.message || "Failed to connect Facebook page");
    },
  });
};
