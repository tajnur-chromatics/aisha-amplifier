"use client";

import { usePathname } from "next/navigation";
import { ReactNode, useEffect, useRef, useState } from "react";

import { BrandSetupStepTransition } from "@/features/brand-setup/components/brand-setup-step-transition";
import { cn } from "@/lib/utils";

interface OnboardingMainProps {
  children: ReactNode;
}

export function OnboardingMain({ children }: OnboardingMainProps) {
  const pathname = usePathname();
  const mainRef = useRef<HTMLElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const [isCentered, setIsCentered] = useState(true);

  const isChooseContentStep = pathname?.includes("/onboarding/choose-content");
  const maxWidthClass = isChooseContentStep ? "max-w-4xl" : "max-w-2xl 2xl:max-w-4xl";

  useEffect(() => {
    const mainEl = mainRef.current;
    const contentEl = contentRef.current;

    if (!mainEl || !contentEl) return;

    const updateLayout = () => {
      const fits = contentEl.scrollHeight <= mainEl.clientHeight;
      setIsCentered(fits);
    };

    updateLayout();

    const resizeObserver = new ResizeObserver(() => {
      updateLayout();
    });

    resizeObserver.observe(contentEl);
    resizeObserver.observe(mainEl);

    window.addEventListener("resize", updateLayout);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener("resize", updateLayout);
    };
  }, []);

  return (
    <main ref={mainRef} className="relative flex-1 min-h-0 overflow-y-auto p-4" data-testid="onboarding-layout">
      <div
        ref={contentRef}
        className={cn(
          "w-full mx-auto px-4 sm:px-8 md:px-12",
          maxWidthClass,
          "px-0",
          isCentered ? "flex flex-col justify-center min-h-full" : "",
        )}
      >
        <BrandSetupStepTransition pathname={pathname ?? ""}>{children}</BrandSetupStepTransition>
      </div>
    </main>
  );
}
