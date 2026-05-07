"use client";

import { createContext, useContext, useState, ReactNode } from "react";
import { useConnectedPages } from "@/features/social-connections/facebook/hooks/use-connected-pages";
import type { ConnectedPage } from "@/features/social-connections/facebook/types";

interface PageSelectorContextValue {
  selectedPageTokenId: number | null;
  setSelectedPageTokenId: (id: number | null) => void;
  selectedPage: ConnectedPage | null;
  pages: ConnectedPage[];
  isLoading: boolean;
}

const PageSelectorContext = createContext<PageSelectorContextValue | undefined>(
  undefined
);

export function PageSelectorProvider({ children }: { children: ReactNode }) {
  const [selectedPageTokenId, setSelectedPageTokenId] = useState<number | null>(
    null
  );
  const { data: pages, isLoading } = useConnectedPages();

  // Get active pages (both FB and IG)
  const activePages = pages?.filter((p) => p.isActive) ?? [];

  // No auto-select - user must explicitly choose a page

  // Find selected page object
  const selectedPage =
    activePages.find((p) => p.userPageTokenId === selectedPageTokenId) ?? null;

  return (
    <PageSelectorContext.Provider
      value={{
        selectedPageTokenId,
        setSelectedPageTokenId,
        selectedPage,
        pages: activePages,
        isLoading,
      }}
    >
      {children}
    </PageSelectorContext.Provider>
  );
}

export function usePageSelector() {
  const context = useContext(PageSelectorContext);
  if (context === undefined) {
    throw new Error(
      "usePageSelector must be used within a PageSelectorProvider"
    );
  }
  return context;
}
