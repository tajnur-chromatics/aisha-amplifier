"use client";

import { useEffect, ReactNode } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/context/auth/auth-context";

interface RoleGuardProps {
  children: ReactNode;
}

export function RoleGuard({ children }: RoleGuardProps) {
  const { isAuthenticated, isLoading, user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    // If authentication check is complete and user is not authenticated
    if (!isLoading && !isAuthenticated) {
      // Store the current path for redirect after login
      if (typeof window !== "undefined") {
        sessionStorage.setItem("redirectAfterLogin", pathname);
      }
      router.push("/login");
      return;
    }

    // If user is authenticated but on wrong dashboard
    if (!isLoading && isAuthenticated && user) {
      const isAdminPath = pathname.startsWith("/admin");
      const isAdmin = user.role === "Admin" || user.role === "superadmin";

      // Redirect admin users away from regular dashboard
      if (isAdmin && pathname === "/dashboard") {
        router.push("/admin/dashboard");
        return;
      }

      // Redirect regular users away from admin routes
      if (!isAdmin && isAdminPath) {
        router.push("/dashboard");
        return;
      }
    }
  }, [isAuthenticated, isLoading, user, router, pathname]);

  // Show loading state while checking authentication
  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Don't render children if not authenticated
  if (!isAuthenticated) {
    return null;
  }

  // User is authenticated, render children
  return <>{children}</>;
}
