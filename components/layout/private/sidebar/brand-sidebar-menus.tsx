"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { BrandRoute } from "@/constants/navigation/paths";

interface BrandSidebarMenusProps {
  groupedRoutes: Record<string, BrandRoute[]>;
}

const CATEGORY_LABELS: Record<string, string> = {
  overview: "OVERVIEW",
  creation: "CREATION",
  operate: "OPERATE",
  settings: "SETTINGS",
};

export default function BrandSidebarMenus({ groupedRoutes }: BrandSidebarMenusProps) {
  const pathName = usePathname();
  const { isMobile, setOpenMobile, open } = useSidebar();

  const isActive = (url: string) => {
    // Exact match for brand overview
    if (url.match(/^\/brands\/\d+\/overview$/)) {
      return pathName === url;
    }
    // For other paths, check if pathname starts with the url
    return pathName?.startsWith(url) || false;
  };

  const handleMenuItemClick = () => {
    if (isMobile) {
      setOpenMobile(false);
    }
  };

  return (
    <div className="">
      {Object.entries(groupedRoutes)
        .filter(([_, routes]) => routes.length > 0)
        .map(([category, routes]) => (
          <SidebarGroup key={category} className="py-0">
            {open && (
              <SidebarGroupLabel className="text-xs font-semibold text-sidebar-group-label">
                {CATEGORY_LABELS[category]}
              </SidebarGroupLabel>
            )}
            <SidebarMenu className="py-1">
              {routes.map((route) => (
                <SidebarMenuItem key={route.path} className="h-10 flex items-center">
                  <Link href={route.path} className="w-full h-full cursor-pointer" onClick={handleMenuItemClick}>
                    <SidebarMenuButton
                      tooltip={route.title}
                      isActive={isActive(route.path)}
                      className="h-full cursor-pointer text-sidebar-item data-[active=true]:bg-sidebar-item-active-bg data-[active=true]:text-sidebar-item-active"
                    >
                      {route.icon && <route.icon />}
                      <span
                        className={
                          route.featured
                            ? "font-semibold bg-gradient-to-r dark:from-purple-300 from-purple-700 via-pink-400 to-orange-800 dark:to-orange-300 bg-clip-text text-transparent"
                            : ""
                        }
                      >
                        {route.title}
                      </span>
                    </SidebarMenuButton>
                  </Link>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
        ))}
    </div>
  );
}
