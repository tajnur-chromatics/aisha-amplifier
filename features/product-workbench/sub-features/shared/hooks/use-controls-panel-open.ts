"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "workbench-controls-open";

export function useControlsPanelOpen(defaultValue = true) {
  const [open, setOpen] = useState<boolean>(defaultValue);

  // Hydrate from localStorage after mount to avoid SSR mismatch
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw !== null) setOpen(raw === "true");
    } catch {
      // ignore
    }
  }, []);

  function toggle() {
    setOpen((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(STORAGE_KEY, String(next));
      } catch {
        // ignore
      }
      return next;
    });
  }

  return { open, toggle };
}
