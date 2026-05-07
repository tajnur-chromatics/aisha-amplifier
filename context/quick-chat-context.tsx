"use client";

import { usePathname } from "next/navigation";
import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useBrandContext } from "@/context/brand-context";

interface QuickChatContextValue {
  isOpen: boolean;
  isExpanded: boolean;
  brandId: number | null;
  activeConversationId: number | null;
  open: (conversationId?: number | null) => void;
  close: () => void;
  toggle: () => void;
  toggleExpanded: () => void;
  setActiveConversationId: (id: number | null) => void;
}

const QuickChatContext = createContext<QuickChatContextValue | null>(null);

interface QuickChatProviderProps {
  children: ReactNode;
}

export function QuickChatProvider({ children }: QuickChatProviderProps) {
  const { brandIdFromUrl } = useBrandContext();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [activeConversationId, setActiveConversationIdState] = useState<number | null>(null);

  const open = useCallback((conversationId?: number | null) => {
    setIsOpen(true);
    if (typeof conversationId === "number") {
      setActiveConversationIdState(conversationId);
    }
  }, []);

  const close = useCallback(() => {
    setIsOpen(false);
    setIsExpanded(false);
  }, []);

  const toggle = useCallback(() => {
    setIsOpen((prev) => !prev);
  }, []);

  const toggleExpanded = useCallback(() => {
    setIsExpanded((prev) => !prev);
  }, []);

  const setActiveConversationId = useCallback((id: number | null) => {
    setActiveConversationIdState(id);
  }, []);

  // Collapse expanded chat on navigation
  const prevPathnameRef = useRef(pathname);
  useEffect(() => {
    if (pathname !== prevPathnameRef.current) {
      setIsExpanded(false);
      prevPathnameRef.current = pathname;
    }
  }, [pathname]);

  // Reset conversation state when brand changes
  const prevBrandIdRef = useRef(brandIdFromUrl);
  useEffect(() => {
    if (prevBrandIdRef.current !== null && brandIdFromUrl !== prevBrandIdRef.current) {
      setActiveConversationIdState(null);
      setIsExpanded(false);
    }
    prevBrandIdRef.current = brandIdFromUrl;
  }, [brandIdFromUrl]);

  const value = useMemo<QuickChatContextValue>(
    () => ({
      isOpen,
      isExpanded,
      brandId: brandIdFromUrl,
      activeConversationId,
      open,
      close,
      toggle,
      toggleExpanded,
      setActiveConversationId,
    }),
    [
      isOpen,
      isExpanded,
      brandIdFromUrl,
      activeConversationId,
      open,
      close,
      toggle,
      toggleExpanded,
      setActiveConversationId,
    ],
  );

  return <QuickChatContext.Provider value={value}>{children}</QuickChatContext.Provider>;
}

export function useQuickChat() {
  const context = useContext(QuickChatContext);
  if (!context) {
    throw new Error("useQuickChat must be used within a QuickChatProvider");
  }
  return context;
}
