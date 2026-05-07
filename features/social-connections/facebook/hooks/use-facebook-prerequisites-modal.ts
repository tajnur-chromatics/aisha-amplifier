"use client";

import { useState } from "react";

/**
 * Hook to manage the Facebook prerequisites modal state
 * Handles showing/hiding the modal and proceeding with authentication
 */
export const useFacebookPrerequisitesModal = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const openModal = () => {
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  const proceedWithAuth = () => {
    setIsModalOpen(false);
    // Return true to indicate we should proceed with authentication
    return true;
  };

  return {
    isModalOpen,
    openModal,
    closeModal,
    proceedWithAuth,
  };
};