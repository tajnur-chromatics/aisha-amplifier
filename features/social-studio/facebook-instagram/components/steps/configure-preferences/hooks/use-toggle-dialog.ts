"use client";

import { useState, useCallback } from "react";
import { toast } from "sonner";
import {
  useToggleAutoGenerateComment,
  useToggleAutoGeneratePost,
} from "@/features/social-connections/facebook/hooks/use-social-media-toggle";
import type { ToggleDialogState, ToggleType } from "../types";

const initialState: ToggleDialogState = {
  isOpen: false,
  type: "post",
};

export function useToggleDialog() {
  const [dialogState, setDialogState] = useState<ToggleDialogState>(initialState);

  const toggleAutoGeneratePost = useToggleAutoGeneratePost();
  const toggleAutoGenerateComment = useToggleAutoGenerateComment();

  const openDialog = useCallback(
    (type: ToggleType, pageId: string, pageName: string, currentStatus: boolean) => {
      setDialogState({
        isOpen: true,
        type,
        pageId,
        pageName,
        currentStatus,
      });
    },
    []
  );

  const closeDialog = useCallback(() => {
    setDialogState(initialState);
  }, []);

  const handleConfirm = useCallback(async () => {
    if (!dialogState.pageId) return;

    const { type, currentStatus, pageName } = dialogState;
    const isPost = type === "post";
    const mutation = isPost ? toggleAutoGeneratePost : toggleAutoGenerateComment;
    const featureName = isPost ? "Posting" : "Commenting";

    try {
      await mutation.mutateAsync(dialogState.pageId);
      const action = currentStatus ? "Disabled" : "Enabled";
      toast.success(`Automatic ${featureName} ${action}`, {
        description: `Automatic ${isPost ? "post" : "comment"} generation has been ${action.toLowerCase()}.`,
      });
      closeDialog();
    } catch (error) {
      console.error(`Toggle Auto ${featureName} Error:`, error);
      toast.error(`Failed to Toggle Automatic ${featureName}`, {
        description: "Please try again.",
      });
    }
  }, [dialogState, toggleAutoGeneratePost, toggleAutoGenerateComment, closeDialog]);

  const isPending =
    dialogState.type === "post"
      ? toggleAutoGeneratePost.isPending
      : toggleAutoGenerateComment.isPending;

  return {
    dialogState,
    openDialog,
    closeDialog,
    handleConfirm,
    isPending,
    openPostDialog: (pageId: string, pageName: string, currentStatus: boolean) =>
      openDialog("post", pageId, pageName, currentStatus),
    openCommentDialog: (pageId: string, pageName: string, currentStatus: boolean) =>
      openDialog("comment", pageId, pageName, currentStatus),
  };
}
