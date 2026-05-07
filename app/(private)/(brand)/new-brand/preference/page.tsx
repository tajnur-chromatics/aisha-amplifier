"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { PreferenceStep } from "@/features/brand-setup/components/preference-step";

export default function NewBrandPreferencePage() {
  const pathname = usePathname();
  // Reset scroll position to top when navigating between steps
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return <PreferenceStep />;
}
