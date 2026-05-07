"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from "@/components/ui/sidebar";

interface PrivateLayoutSidebarMenusProps {
  items: {
    title: string;
    url: string;
    icon?: React.FC<React.SVGProps<SVGSVGElement>>;
    featured?: boolean;
    comingSoon?: boolean;
  }[];
  showPadding?: boolean;
}

export default function PrivateLayoutSidebarMenus({ items, showPadding = true }: PrivateLayoutSidebarMenusProps) {
  const pathName = usePathname();
  const { isMobile, setOpenMobile } = useSidebar();

  const isActive = (url: string) => {
    // Exact match for root paths
    if (url === "/dashboard" || url === "/admin/dashboard") {
      return pathName === url;
    }
    // For other paths, check if pathname starts with the url
    return pathName?.startsWith(url) || false;
  };

  const handleMenuItemClick = () => {
    // Close sidebar on mobile when a menu item is clicked
    if (isMobile) {
      setOpenMobile(false);
    }
  };

  return (
    <SidebarMenu className={showPadding ? "py-1 px-2" : "py-1"}>
      {items.map((item) => (
        <SidebarMenuItem key={item.url} className="h-10 flex items-center">
          {item.comingSoon ? (
            <SidebarMenuButton
              tooltip={item.title}
              isActive={false}
              className={`h-full cursor-not-allowed opacity-60 ${item.featured ? "font-semibold" : ""}`}
              data-testid={`sidebar-menu-item-${item.url.replace(/\//g, "-")}`}
            >
              {item.icon && <item.icon />}
              <span>{item.title}</span>
              <span className="border ml-auto text-[10px] font-medium bg-muted text-muted-foreground px-1.5 py-0.5 rounded-full leading-none">
                Coming Soon
              </span>
            </SidebarMenuButton>
          ) : (
            <Link href={item.url} className="w-full h-full cursor-pointer" onClick={handleMenuItemClick}>
              <SidebarMenuButton
                tooltip={item.title}
                isActive={isActive(item.url)}
                className={`h-full cursor-pointer text-sidebar-item ${
                  item.featured
                    ? "font-semibold"
                    : "data-[active=true]:bg-sidebar-item-active-bg data-[active=true]:text-sidebar-item-active"
                }`}
              >
                {item.icon && <item.icon />}
                <span
                  className={
                    item.featured
                      ? "bg-linear-to-r dark:from-purple-300 from-purple-700 via-pink-400 to-orange-800 dark:to-orange-300  bg-clip-text text-transparent"
                      : ""
                  }
                >
                  {item.title}
                </span>
              </SidebarMenuButton>
            </Link>
          )}
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  );
}
