import { useQuery } from "@tanstack/react-query";
import { getAishaAIContent } from "../services/aisha-ai-content.service";

const QUERY_KEY = "aishaAIContent";

export const useAishaAIContent = (bentoAIContentId: number | undefined) => {
  const query = useQuery({
    queryKey: [QUERY_KEY, bentoAIContentId],
    queryFn: () => getAishaAIContent(bentoAIContentId!),
    enabled: !!bentoAIContentId,
    refetchOnWindowFocus: false,
    staleTime: 5 * 60 * 1000,
  });

  return {
    content: query.data ?? null,
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
  };
};