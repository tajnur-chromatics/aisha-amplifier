"use client";

import { useParams, usePathname } from "next/navigation";
import ThemeToggle from "@/components/layout/theme-toggle";
import { useAuth } from "@/context/auth/auth-context";
import { UserCreditBadge } from "@/features/billing/components/user-credit-badge";
import { QuickChatToggle } from "@/features/quick-chat/components/quick-chat-toggle";
import { AutomationStatusButton } from "./automation-status-button";
import { BrandSwitcher } from "./brand-switcher";
import MobileSidebarTrigger from "./mobile-sidebar-trigger";
import { NotificationBell } from "./notification-bell";
import { UserProfile } from "./user-profile";

export default function PrivateLayoutHeader() {
  const { user } = useAuth();
  const { brandId } = useParams();
  const pathname = usePathname();

  // Check if user is admin
  const isAdmin = user?.role === "Admin" || user?.role === "superadmin";
  const isAishaAi = pathname.includes("/aisha-ai");

  return (
    <header className="private-header border-b border-border sticky top-0 z-30 h-16 sm:h-19 px-2 sm:px-4 py-2 sm:py-4 w-full flex items-center justify-between gap-2 bg-background">
      <div className="flex items-center gap-2 sm:gap-4">
        <MobileSidebarTrigger />
        {!isAdmin && <BrandSwitcher />}
      </div>

      <div className="flex items-center gap-1 sm:gap-2">
        <div className="hidden lg:block">{!isAdmin && <AutomationStatusButton />}</div>
        <div className="hidden lg:block">{!isAdmin && <UserCreditBadge />}</div>
        {!!brandId && !isAishaAi && <QuickChatToggle />}
        <div className="hidden lg:block">
          <ThemeToggle />
        </div>
        <NotificationBell />
        <UserProfile />
      </div>
    </header>
  );
}
