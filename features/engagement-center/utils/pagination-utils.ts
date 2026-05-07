import { PaginationInfo } from "../types/aisha-comment-types";

export const parsePaginationHeader = (
  headerValue: string | null
): PaginationInfo | null => {
  if (!headerValue) return null;
  try {
    return JSON.parse(headerValue);
  } catch (error) {
    console.error("Failed to parse pagination header:", error);
    return null;
  }
};

export const buildPaginatedResponse = <T>(
  data: T[],
  paginationHeader: string | null,
  pageNumber: number,
  pageSize: number
) => {
  const paginationInfo = parsePaginationHeader(paginationHeader);

  const defaultPagination: PaginationInfo = {
    currentPage: pageNumber,
    itemsPerPage: pageSize,
    totalItems: Array.isArray(data) ? data.length : 0,
    totalPages: 1,
  };

  return {
    data: data || [],
    pagination: paginationInfo || defaultPagination,
  };
};
