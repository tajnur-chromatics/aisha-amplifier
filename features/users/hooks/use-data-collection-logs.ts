import { useQuery } from "@tanstack/react-query";
import { getDataCollectionLogs } from "../services/data-collection-logs.service";
import {
  DataCollectionLogsPagination,
  DataCollectionLogsParams,
  UserDataCollectionLogDto,
} from "../types/data-collection-logs.types";

export const useDataCollectionLogs = (params: DataCollectionLogsParams) => {
  const query = useQuery<{
    logs: UserDataCollectionLogDto[];
    pagination: DataCollectionLogsPagination | null;
  }>({
    queryKey: ["data-collection-logs", params],
    queryFn: async () => {
      const response = await getDataCollectionLogs(params);
      const paginationHeader = response.headers?.pagination;
      const pagination = paginationHeader ? JSON.parse(paginationHeader) : null;
      return { logs: response.data, pagination };
    },
  });

  return {
    logs: query.data?.logs,
    pagination: query.data?.pagination,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
};
