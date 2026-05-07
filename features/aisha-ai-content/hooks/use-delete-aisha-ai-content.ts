"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { deleteAishaAIContent } from "../services/aisha-ai-content.service";
import { AISHA_AI_CONTENTS_QUERY_KEY } from "./use-aisha-ai-contents";

export const useDeleteAishaAIContent = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (bentoAIContentId: number) =>
      deleteAishaAIContent(bentoAIContentId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [AISHA_AI_CONTENTS_QUERY_KEY],
      });
      toast.success("Content deleted successfully");
    },
    onError: () => {
      toast.error("Failed to delete content");
    },
  });
};
