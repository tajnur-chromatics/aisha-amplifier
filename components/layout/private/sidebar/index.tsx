"use client";

import { ArrowLeft } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import * as React from "react";
import AishaLogoLong from "@/assets/logos/aisha-logo-long";
import AishaLogoShort from "@/assets/logos/aisha-logo-short";
import { Button } from "@/components/ui/button";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
  BrandRoute,
  getBrandSidebarRoutes,
  getSidebarRoutesByRole,
  ORGANIZATION_SIDEBAR_ROUTES,
} from "@/constants/navigation/paths";
import { useAuth } from "@/context/auth/auth-context";
import { useBrandContext } from "@/context/brand-context";
import { cn } from "@/lib/utils";
import BrandSidebarMenus from "./brand-sidebar-menus";
import PrivateLayoutSidebarMenus from "./sidebar-menus";

// Routes that should have the sidebar collapsed
const COLLAPSED_SIDEBAR_ROUTES = ["/content-assistant", "/calendar"];

export default function PrivateLayoutSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { open, setOpen } = useSidebar();
  const { user } = useAuth();
  const { brandIdFromUrl } = useBrandContext();
  const pathname = usePathname();
  const router = useRouter();
  const hasAutomaticallyCollapsed = React.useRef(false);

  // Check if user is admin
  const isAdmin = user?.role === "Admin" || user?.role === "superadmin";

  // Collapse sidebar by default on specific routes
  const shouldCollapseSidebar = COLLAPSED_SIDEBAR_ROUTES.some((route) => pathname.includes(route));

  React.useEffect(() => {
    if (shouldCollapseSidebar && !hasAutomaticallyCollapsed.current) {
      setOpen(false);
      hasAutomaticallyCollapsed.current = true;
    }
  }, [shouldCollapseSidebar, setOpen]);

  const handleBackToAllBrands = () => {
    router.push("/brands");
  };

  // Admin routes (original behavior)
  const adminRoutes = getSidebarRoutesByRole(user?.role);
  const supportRoute = adminRoutes.find((route) => route.category === "help");
  const mainAdminRoutes = adminRoutes.filter((route) => route.category !== "help");

  const adminNavItems = mainAdminRoutes.map((route) => ({
    title: route.title,
    url: route.path,
    icon: route.icon,
    isActive: false,
    featured: route.featured,
  }));

  const supportItem = supportRoute
    ? {
        title: supportRoute.title,
        url: supportRoute.path,
        icon: supportRoute.icon,
        isActive: false,
      }
    : null;

  // Organization-level routes for regular users
  const organizationNavItems = ORGANIZATION_SIDEBAR_ROUTES.map((route) => ({
    title: route.title,
    url: route.path,
    icon: route.icon,
    isActive: false,
    featured: route.featured,
    comingSoon: route.comingSoon,
  }));

  // User support ticket item
  const userRoutes = getSidebarRoutesByRole(user?.role);
  const userSupportRoute = userRoutes.find((route) => route.path === "/support-tickets");
  const userSupportTicketItem = userSupportRoute
    ? {
        title: userSupportRoute.title,
        url: userSupportRoute.path,
        icon: userSupportRoute.icon,
        isActive: false,
      }
    : null;

  // Group brand routes by category
  const groupedBrandRoutes = React.useMemo(() => {
    const brandRoutes = brandIdFromUrl ? getBrandSidebarRoutes(brandIdFromUrl) : [];
    const groups: Record<string, BrandRoute[]> = {
      overview: [],
      creation: [],
      operate: [],
      settings: [],
    };

    brandRoutes.forEach((route) => {
      if (groups[route.brandCategory]) {
        groups[route.brandCategory].push(route);
      }
    });

    return groups;
  }, [brandIdFromUrl]);

  // Render admin sidebar (original behavior)
  if (isAdmin) {
    return (
      <Sidebar collapsible="icon" {...props}>
        <SidebarHeader className="h-16 sm:h-19 items-start justify-center border-b border-border mb-4">
          <div className="flex items-center gap-2 [&_g>path]:fill-sidebar-logo">
            {open ? <AishaLogoLong className="h-12" /> : <AishaLogoShort className="h-8" />}
            {open && (
              <span className="rounded-full bg-violet-100 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-violet-600 dark:bg-violet-900/40 dark:text-violet-300">
                Beta
              </span>
            )}
          </div>
          <SidebarTrigger
            className={cn(
              "absolute top-6 z-31 rounded-full border bg-sidebar p-1 shadow hidden md:block translate-x-1/2",
              open ? "right-5" : "right-0",
            )}
            aria-label="Collapse sidebar"
          />
        </SidebarHeader>
        <SidebarContent className="px-2">
          <PrivateLayoutSidebarMenus items={adminNavItems} />
        </SidebarContent>
        {supportItem && (
          <SidebarFooter className="pb-4">
            <PrivateLayoutSidebarMenus items={[supportItem]} showPadding={false} />
          </SidebarFooter>
        )}
        <SidebarRail />
      </Sidebar>
    );
  }

  // Render user sidebar (new behavior with brand selection)
  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader className="h-16 sm:h-19 items-start justify-center border-b border-border mb-4">
        <div className="flex items-center gap-2 [&_g>path]:fill-sidebar-logo">
          {open ? <AishaLogoLong className="h-12" /> : <AishaLogoShort className="h-8" />}
          {open && (
            <span className="rounded-full bg-violet-100 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-violet-600 dark:bg-violet-900/40 dark:text-violet-300">
              Beta
            </span>
          )}
        </div>
        <SidebarTrigger
          className={cn(
            "absolute top-6 z-31 rounded-full p-1 hidden md:block translate-x-1/2",
            open ? "right-5" : "right-0 bg-white dark:bg-black/80 border",
          )}
          aria-label="Collapse sidebar"
        />
      </SidebarHeader>

      <SidebarContent>
        {brandIdFromUrl ? (
          <>
            {/* Back to All Brands */}
            <div className="mx-2 mb-2">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size={open ? "default" : "icon"}
                    className={cn(
                      "text-muted-foreground hover:text-foreground hover:bg-sidebar-accent rounded-lg bg-sidebar-back-bg transition-[color,background-color] duration-200 ease-in-out",
                      open ? "w-full justify-start gap-2" : "mx-auto",
                    )}
                    onClick={handleBackToAllBrands}
                  >
                    <ArrowLeft className="h-4 w-4 shrink-0" />
                    {open && "Back to All Brands"}
                  </Button>
                </TooltipTrigger>
                {!open && <TooltipContent side="right">Back to All Brands</TooltipContent>}
              </Tooltip>
            </div>

            {/* Brand-level menus with categories */}
            <BrandSidebarMenus groupedRoutes={groupedBrandRoutes} />
          </>
        ) : (
          /* Organization-level menus */
          <PrivateLayoutSidebarMenus items={organizationNavItems} />
        )}
      </SidebarContent>

      {/* Support ticket menu at bottom */}
      {userSupportTicketItem && (
        <SidebarFooter className="pb-4">
          <PrivateLayoutSidebarMenus items={[userSupportTicketItem]} showPadding={false} />
        </SidebarFooter>
      )}

      <SidebarRail />
    </Sidebar>
  );
}
