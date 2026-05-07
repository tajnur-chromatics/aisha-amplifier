"use client";

import { APP_ROUTES } from "@/constants/navigation/paths";
import { usePathname } from "next/navigation";

export default function ActiveMenuDisplay() {
  const pathname = usePathname();

  // Sort routes by path length (longest first) to match most specific route
  const sortedRoutes = Object.values(APP_ROUTES).sort(
    (a, b) => b.path.length - a.path.length
  );

  const activeRoute = sortedRoutes.find((route) => {
    // Exact match for dashboard routes
    if (route.path === "/dashboard" || route.path === "/admin/dashboard") {
      return pathname === route.path;
    }
    // For other routes, check if pathname starts with route path
    return pathname?.startsWith(route.path);
  });

  const menuName = activeRoute?.title || "";
  const menuDescription = activeRoute?.description || "";

  return (
    <div className="flex flex-col">
      <h2 className="text-medium sm:text-lg md:text-xl font-medium leading-tight">
        {menuName}
      </h2>
      {menuDescription && (
        <p className="text-xs text-muted-foreground hidden sm:block">
          {menuDescription}
        </p>
      )}
    </div>
  );
}
