"use client";

import React from "react";
import { useAuth } from "@/context/auth/auth-context";
// Import ABAC types
import { Action, ResourceAttributes } from "@/constants/auth";

interface PermissionGateProps {
  // Required action the user wants to perform
  action: Action;
  // Optional attributes of the resource being accessed
  resourceAttributes?: ResourceAttributes;
  // Fallback component if access is denied
  fallback?: React.ReactNode;
  children: React.ReactNode;
}

export const PermissionGate: React.FC<PermissionGateProps> = ({
  action,
  resourceAttributes,
  fallback = null, // Keep fallback null by default for inline usage
  children,
}) => {
  // Use canAccess from the context
  const { canAccess, isLoading } = useAuth();

  // Show nothing while loading (consistent behavior)
  if (isLoading) {
    return null;
  }

  // Use the PDP to check access
  const hasAccess = canAccess(action, resourceAttributes);

  if (!hasAccess) {
    return <>{fallback}</>;
  }

  // Render children if access is permitted
  return <>{children}</>;
};
