"use client";

import { usePathname } from "next/navigation";
import { ReactNode } from "react";
import { RoleGuard } from "@/components/auth/role-guard";

import PrivateLayoutHeader from "@/components/layout/private/header";
import PrivateLayoutSidebar from "@/components/layout/private/sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { SidebarOffsetProvider } from "@/context/sidebar-offset-context";

import { NoBrandsBanner } from "@/features/brand/components/no-brands-banner";
import { OnboardingStatusBanner } from "@/features/dashboard/components/onboarding-status-banner";

interface PrivateLayoutProps {
  children: ReactNode;
}

export default function PrivateLayout({ children }: PrivateLayoutProps) {
  const pathname = usePathname();

  // Collapse sidebar by default on content-assistant initial page
  const isContentAssistantInitialPage = pathname === "/content-assistant";

  return (
    <RoleGuard>
      <SidebarProvider defaultOpen={!isContentAssistantInitialPage}>
        <div className="flex min-h-screen w-full bg-background relative">
          {/* Sidebar */}
          <PrivateLayoutSidebar className="z-31" />

          {/* Main Content */}
          <SidebarInset className="min-w-0">
            <SidebarOffsetProvider>
              <PrivateLayoutHeader />
              <NoBrandsBanner />

              <main className="flex flex-1 flex-col gap-4 p-3 bg-background min-w-0">
                <OnboardingStatusBanner />

                {children}
              </main>
            </SidebarOffsetProvider>
          </SidebarInset>
        </div>
      </SidebarProvider>
    </RoleGuard>
  );
}
