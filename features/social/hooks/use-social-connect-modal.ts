"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/context/auth/auth-context";
import { shouldShowConnectModal } from "@/utils/social/social-connect-tracking";

/**
 * Hook to manage the social connect modal state and logic
 * Determines when to show the modal based on user authentication and tracking data
 */
export const useSocialConnectModal = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { isAuthenticated, isLoading, user } = useAuth();

  useEffect(() => {
    // Don't show modal if user is not authenticated, still loading, or no user data
    if (!isAuthenticated || isLoading || !user) {
      setIsModalOpen(false);
      return;
    }

    // Check if modal should be shown based on tracking logic
    const shouldShow = shouldShowConnectModal();
    setIsModalOpen(shouldShow);
  }, [isAuthenticated, isLoading, user]);

  const closeModal = () => {
    setIsModalOpen(false);
  };

  return {
    isModalOpen,
    closeModal,
  };
};