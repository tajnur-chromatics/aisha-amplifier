"use client";

import { useEffect, ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/auth/auth-context";

interface AdminGuardProps {
  children: ReactNode;
}

export function AdminGuard({ children }: AdminGuardProps) {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // If authentication check is complete and user is not admin
    if (!isLoading && user && user.role !== "Admin" && user.role !== "superadmin") {
      // Redirect non-admin users to regular dashboard
      router.push("/dashboard");
    }
  }, [user, isLoading, router]);

  // Show loading state while checking authentication
  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Don't render children if not admin
  if (!user || (user.role !== "Admin" && user.role !== "superadmin")) {
    return null;
  }

  // User is admin, render children
  return <>{children}</>;
}