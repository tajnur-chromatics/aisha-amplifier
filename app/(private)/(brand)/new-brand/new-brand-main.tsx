"use client";

import { usePathname } from "next/navigation";
import { ReactNode, useEffect, useRef, useState } from "react";
import { BrandSetupStepTransition } from "@/features/brand-setup/components/brand-setup-step-transition";
import { cn } from "@/lib/utils";

interface NewBrandMainProps {
  children: ReactNode;
}

export function NewBrandMain({ children }: NewBrandMainProps) {
  const pathname = usePathname();
  const mainRef = useRef<HTMLElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const [isCentered, setIsCentered] = useState(true);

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
    <main ref={mainRef} className="flex-1 min-h-0 overflow-y-auto p-4" data-testid="new-brand-layout">
      <div
        ref={contentRef}
        className={cn(
          "w-full mx-auto px-4 sm:px-8 md:px-12",
          pathname?.includes("choose-content") ? "max-w-4xl" : "max-w-2xl",
          isCentered ? "flex flex-col justify-center min-h-full" : "",
        )}
      >
        <BrandSetupStepTransition pathname={pathname ?? ""}>{children}</BrandSetupStepTransition>
      </div>
    </main>
  );
}
