"use client";

import { useEffect, useRef } from "react";
import { useSidebar } from "@/components/ui/sidebar";

/**
 * Collapses the app sidebar on mount and restores it to its prior state on
 * unmount. Captures the initial open state once so manual toggles by the user
 * during the page lifetime do not change the restore decision.
 */
export function useSidebarCollapsedOnMount() {
  const { open, setOpen } = useSidebar();
  const wasOpenRef = useRef(open);
  const setOpenRef = useRef(setOpen);
  setOpenRef.current = setOpen;

  useEffect(() => {
    const wasOpen = wasOpenRef.current;
    const setOpenFn = setOpenRef;
    if (wasOpen) setOpenFn.current(false);
    return () => {
      if (wasOpen) setOpenFn.current(true);
    };
  }, []);
}
