"use client";

import { useEffect, ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useCurrentUser } from "@/hooks/use-current-user";

interface OrganizationGuardProps {
  children: ReactNode;
}

export function OrganizationGuard({ children }: OrganizationGuardProps) {
  const { data: currentUser, isLoading } = useCurrentUser();
  const router = useRouter();

  useEffect(() => {
    // If user data is loaded and user doesn't have manageOrganization permission
    if (!isLoading && currentUser && !currentUser.manageOrganization) {
      // Redirect to dashboard
      router.push("/dashboard");
    }
  }, [currentUser, isLoading, router]);

  // Show loading state while checking user data
  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Don't render children if user doesn't have permission
  if (!currentUser?.manageOrganization) {
    return null;
  }

  // User has permission, render children
  return <>{children}</>;
}
