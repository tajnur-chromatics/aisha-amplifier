"use client";

import { Button } from "@/components/ui/button";
import { ManageAuthToken } from "@/utils/auth/manage-auth-token";
import { ROLES } from "@/constants/auth/roles";
import { useRouter } from "next/navigation";
import { ButtonHTMLAttributes, useEffect, useState } from "react";

interface SmartAuthButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "login" | "signup";
  className?: string;
  children?: React.ReactNode;
}

export function SmartAuthButton({
  variant = "login",
  className,
  children,
  onClick,
  ...props
}: SmartAuthButtonProps) {
  const router = useRouter();

  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [hydrated, setHydrated] = useState(false); // flag to wait for client
    useEffect(() => {
    setHydrated(true);
    setIsLoggedIn(ManageAuthToken.isTokenValid());
  }, []);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();

    // Call any additional onClick handler passed as props
    if (onClick) {
      onClick(e);
    }

    // Check if user has a valid token
    const isTokenValid = ManageAuthToken.isTokenValid();

    if (isTokenValid) {
      // Get user data from token or localStorage
      const user = ManageAuthToken.getUser();

      if (user && user.role) {
        // Redirect based on role
        // Currently all roles go to the same dashboard, but this can be customized
        switch (user.role) {
          case ROLES.SuperAdmin:
            router.push("/dashboard");
            break;
          case ROLES.Admin:
            router.push("/dashboard");
            break;
          case ROLES.User:
            router.push("/dashboard");
            break;
          default:
            // Default redirect for any other roles
            router.push("/dashboard");
        }
      } else {
        // If we can't get user role, still go to dashboard
        router.push("/dashboard");
      }
    } else {
      // User is not authenticated, go to the auth page
      if (variant === "login") {
        router.push("/login");
      } else {
        router.push("/signup");
      }
    }
  };

  // Check if user is logged in
  if (!hydrated) return null;

  // Default button text based on auth state and variant
  const defaultText = isLoggedIn
    ? "Go to App"
    : (variant === "login" ? "Login" : "Get Started");

  return (
    <Button
      onClick={handleClick}
      className={className}
      {...props}
    >
      {children || defaultText}
    </Button>
  );
}