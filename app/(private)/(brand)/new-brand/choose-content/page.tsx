"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { ChooseContentStep } from "@/features/brand-setup/components/choose-content-step";

export default function NewBrandChooseContentPage() {
  const pathname = usePathname();
  // Reset scroll position to top when navigating between steps
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return <ChooseContentStep />;
}
