"use client";

import { useState } from "react";

/**
 * Hook to manage the Instagram prerequisites modal state
 * Handles showing/hiding the modal and proceeding with authentication
 */
export const useInstagramPrerequisitesModal = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const openModal = () => {
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  const proceedWithAuth = () => {
    setIsModalOpen(false);
    // Modal is closed; consumer handles the authentication flow via onProceed callback
  };

  return {
    isModalOpen,
    openModal,
    closeModal,
    proceedWithAuth,
  };
};
