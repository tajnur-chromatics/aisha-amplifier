import { useState, useMemo, useCallback } from "react";
import { PaginationInfo } from "../types";

interface UsePaginationParams {
  initialPage?: number;
  initialPageSize?: number;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
}

interface UsePaginationReturn {
  currentPage: number;
  pageSize: number;
  setPage: (page: number) => void;
  setPageSize: (size: number) => void;
  nextPage: () => void;
  previousPage: () => void;
  goToFirstPage: () => void;
  goToLastPage: (totalPages: number) => void;
  canGoNext: (paginationInfo?: PaginationInfo) => boolean;
  canGoPrevious: () => boolean;
  pageNumbers: (paginationInfo?: PaginationInfo, maxVisible?: number) => number[];
}

export const usePagination = ({
  initialPage = 1,
  initialPageSize = 10,
  onPageChange,
  onPageSizeChange,
}: UsePaginationParams = {}): UsePaginationReturn => {
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [pageSize, setPageSizeState] = useState(initialPageSize);

  const setPage = useCallback(
    (page: number) => {
      if (page < 1) return;
      setCurrentPage(page);
      onPageChange?.(page);
    },
    [onPageChange]
  );

  const setPageSize = useCallback(
    (size: number) => {
      setPageSizeState(size);
      setCurrentPage(1); // Reset to first page when page size changes
      onPageSizeChange?.(size);
      onPageChange?.(1);
    },
    [onPageSizeChange, onPageChange]
  );

  const nextPage = useCallback(() => {
    setPage(currentPage + 1);
  }, [currentPage, setPage]);

  const previousPage = useCallback(() => {
    setPage(Math.max(1, currentPage - 1));
  }, [currentPage, setPage]);

  const goToFirstPage = useCallback(() => {
    setPage(1);
  }, [setPage]);

  const goToLastPage = useCallback(
    (totalPages: number) => {
      setPage(totalPages);
    },
    [setPage]
  );

  const canGoNext = useCallback(
    (paginationInfo?: PaginationInfo) => {
      if (!paginationInfo) return false;
      return currentPage < paginationInfo.totalPages;
    },
    [currentPage]
  );

  const canGoPrevious = useCallback(() => {
    return currentPage > 1;
  }, [currentPage]);

  const pageNumbers = useCallback(
    (paginationInfo?: PaginationInfo, maxVisible: number = 5) => {
      if (!paginationInfo) return [];

      const { totalPages } = paginationInfo;
      const pages: number[] = [];

      if (totalPages <= maxVisible) {
        // Show all pages if total is less than max visible
        for (let i = 1; i <= totalPages; i++) {
          pages.push(i);
        }
      } else {
        // Calculate range around current page
        const halfVisible = Math.floor(maxVisible / 2);
        let start = Math.max(1, currentPage - halfVisible);
        let end = Math.min(totalPages, currentPage + halfVisible);

        // Adjust range if at the beginning or end
        if (currentPage <= halfVisible) {
          end = maxVisible;
        }
        if (currentPage > totalPages - halfVisible) {
          start = totalPages - maxVisible + 1;
        }

        for (let i = start; i <= end; i++) {
          pages.push(i);
        }
      }

      return pages;
    },
    [currentPage]
  );

  return {
    currentPage,
    pageSize,
    setPage,
    setPageSize,
    nextPage,
    previousPage,
    goToFirstPage,
    goToLastPage,
    canGoNext,
    canGoPrevious,
    pageNumbers,
  };
};