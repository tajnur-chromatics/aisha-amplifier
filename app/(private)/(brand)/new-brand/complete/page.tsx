"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { CompletionStep } from "@/features/brand-setup/components/completion-step";

export default function NewBrandCompletePage() {
  const pathname = usePathname();
  // Reset scroll position to top when navigating between steps
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return <CompletionStep />;
}
