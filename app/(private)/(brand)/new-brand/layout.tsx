"use client";

import { ReactNode } from "react";
import { BrandSetupProvider } from "@/context/brand-setup-context";
import { BrandSetupTransitionProvider } from "@/context/brand-setup-transition-context";
import { NEW_BRAND_FLOW_STEPS } from "@/features/brand-setup/config/brand-setup-steps";
import { NewBrandMain } from "./new-brand-main";

interface NewBrandLayoutProps {
  children: ReactNode;
}

export default function NewBrandLayout({ children }: NewBrandLayoutProps) {
  return (
    <BrandSetupProvider flowType="new-brand">
      <BrandSetupTransitionProvider steps={NEW_BRAND_FLOW_STEPS}>
        <div className="h-full flex flex-col bg-gradient-base relative overflow-hidden">
          {/* Top-left gradient blob */}
          <div className="fixed -top-[200px] -left-[200px] w-[300px] h-[300px] rounded-full bg-[#EF4444] dark:bg-[#ef44446b] blur-[100px] pointer-events-none hidden sm:block z-0" />

          {/* Bottom-right gradient blob */}
          <div className="fixed -bottom-[200px] -right-[200px] w-[300px] h-[300px] rounded-full bg-[#EF4444] dark:bg-[#ef44446b] blur-[100px] pointer-events-none hidden sm:block z-0" />

          {/* Main content wrapper */}
          <div className="relative z-10 flex flex-col flex-1 min-h-0">
            <NewBrandMain>{children}</NewBrandMain>
          </div>
        </div>
      </BrandSetupTransitionProvider>
    </BrandSetupProvider>
  );
}
