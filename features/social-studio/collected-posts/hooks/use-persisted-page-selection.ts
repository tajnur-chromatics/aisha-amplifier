"use client";

import { useEffect, useState } from "react";
import { ConnectedPage } from "@/features/social-connections/facebook/types";

/**
 * Hook to manage page selection with localStorage persistence
 *
 * @param storageKey - Unique key for localStorage (e.g., 'collected-fb-page')
 * @param connectedPages - Array of connected pages
 * @returns [selectedPageId, setSelectedPageId, selectedPage]
 */
export const usePersistedPageSelection = (
  storageKey: string,
  connectedPages: ConnectedPage[] | undefined
): [
  number | null,
  (pageId: number | null) => void,
  ConnectedPage | undefined
] => {
  const [selectedPageId, setSelectedPageId] = useState<number | null>(null);

  // Initialize from localStorage or default to first page
  useEffect(() => {
    if (!connectedPages || connectedPages.length === 0) {
      setSelectedPageId(null);
      return;
    }

    // Try to get stored page ID
    const storedPageId = localStorage.getItem(storageKey);

    if (storedPageId) {
      const pageId = parseInt(storedPageId, 10);

      // Check if the stored page still exists in connected pages
      const pageExists = connectedPages.some(
        (page) => page.userPageTokenId === pageId
      );

      if (pageExists) {
        setSelectedPageId(pageId);
        return;
      }
    }

    // Fallback to first page if no valid stored page
    setSelectedPageId(connectedPages[0].userPageTokenId);
  }, [connectedPages, storageKey]);

  // Persist to localStorage whenever selection changes
  useEffect(() => {
    if (selectedPageId !== null) {
      localStorage.setItem(storageKey, selectedPageId.toString());
    }
  }, [selectedPageId, storageKey]);

  // Find the selected page object
  const selectedPage = connectedPages?.find(
    (page) => page.userPageTokenId === selectedPageId
  );

  // Update function
  const updateSelectedPageId = (pageId: number | null) => {
    setSelectedPageId(pageId);
  };

  return [selectedPageId, updateSelectedPageId, selectedPage];
};
