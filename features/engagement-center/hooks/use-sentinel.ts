"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/services/api";
import {
    SentinelParams,
    CommentAgentTrace,
    SentinelResponse,
    PaginationMetadata,
} from "@/features/engagement-center/types/sentinel-types";

const parsePagination = (
    headers: Record<string, unknown>,
    fallback: Partial<PaginationMetadata> = {}
): PaginationMetadata => {
    const defaults: PaginationMetadata = {
        currentPage: fallback.currentPage ?? 1,
        itemsPerPage: fallback.itemsPerPage ?? 10,
        totalItems: fallback.totalItems ?? 0,
        totalPages: fallback.totalPages ?? 1,
    };

    const raw = headers["pagination"];
    if (typeof raw !== "string") return defaults;

    try {
        return JSON.parse(raw);
    } catch {
        console.error("Failed to parse pagination header");
        return defaults;
    }
};

export const useSentinel = (params: SentinelParams) => {
    const query = useQuery<SentinelResponse>({
        queryKey: ["sentinel", params],
        queryFn: async () => {
            const response = await api.get<CommentAgentTrace[]>("/Sentinel", {
                params: {
                    CommentId: params.commentId,
                    PageNumber: params.pageNumber,
                    PageSize: params.pageSize,
                },
            });

            return {
                data: response.data,
                pagination: parsePagination(response.headers, {
                    currentPage: params.pageNumber,
                    itemsPerPage: params.pageSize,
                    totalItems: 0,
                }),
            };
        },
        enabled: params.commentId > 0,
        staleTime: 30 * 1000,
        gcTime: 5 * 60 * 1000,
    });

    return {
        traces: query.data?.data ?? [],
        pagination: query.data?.pagination,
        totalCount: query.data?.pagination?.totalItems ?? 0,
        isLoading: query.isLoading,
        error: query.error,
        refetch: query.refetch,
    };
};