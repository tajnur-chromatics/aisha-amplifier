import { useCallback, useEffect, useMemo, useRef, useState } from "react";

interface Pagination {
  currentPage: number;
  totalPages: number;
}

interface PageDataSource<T> {
  data: T[] | undefined;
  pagination: Pagination | undefined;
  isLoading: boolean;
  handlePageChange: (page: number) => void;
}

interface UseAccumulatedPagesOptions<T> {
  source: PageDataSource<T>;
  getItemId: (item: T) => string | number;
  /** Clears accumulated items immediately when this reference changes */
  resetKey: unknown;
  /** Optional comparator to re-sort accumulated items after each merge */
  compareFn?: (a: T, b: T) => number;
}

interface UseAccumulatedPagesReturn<T> {
  items: T[];
  hasMore: boolean;
  isInitialLoading: boolean;
  isLoadingMore: boolean;
  loadMore: () => void;
  reset: () => void;
  /** Remove a single item by ID without resetting pagination */
  removeItem: (id: string | number) => void;
  /** Update a single item in place by ID */
  updateItem: (id: string | number, updater: (item: T) => T) => void;
}

export function useAccumulatedPages<T>({
  source,
  getItemId,
  resetKey,
  compareFn,
}: UseAccumulatedPagesOptions<T>): UseAccumulatedPagesReturn<T> {
  const { data, pagination, isLoading, handlePageChange } = source;

  const [items, setItems] = useState<T[]>([]);
  const prevResetKeyRef = useRef(resetKey);
  const getItemIdRef = useRef(getItemId);
  getItemIdRef.current = getItemId;
  const compareFnRef = useRef(compareFn);
  compareFnRef.current = compareFn;

  // Stable reference for page data
  const pageData = useMemo(() => data ?? [], [data]);
  const currentPage = pagination?.currentPage;

  // Combined reset + accumulation effect
  useEffect(() => {
    const isReset = prevResetKeyRef.current !== resetKey;
    if (isReset) {
      prevResetKeyRef.current = resetKey;
    }

    // Temporary empty during refetch — keep showing existing items
    if (!pageData.length && isLoading) return;

    // Real empty response for page 1 or reset — clear items
    if (!pageData.length) {
      if (currentPage === 1 || isReset) setItems([]);
      return;
    }

    const sortFn = compareFnRef.current;
    if (currentPage === 1 || isReset) {
      setItems(sortFn ? [...pageData].sort(sortFn) : pageData);
    } else {
      setItems((prev) => {
        const getId = getItemIdRef.current;
        const existingIds = new Set(prev.map(getId));
        const newItems = pageData.filter((item) => !existingIds.has(getId(item)));
        if (newItems.length === 0) return prev;
        const merged = [...prev, ...newItems];
        return sortFn ? merged.sort(sortFn) : merged;
      });
    }
  }, [resetKey, pageData, currentPage, isLoading]);

  const hasMore = pagination ? pagination.currentPage < pagination.totalPages : false;

  const loadMore = useCallback(() => {
    if (pagination && hasMore) {
      handlePageChange(pagination.currentPage + 1);
    }
  }, [pagination, hasMore, handlePageChange]);

  const reset = useCallback(() => {
    setItems([]);
    handlePageChange(1);
  }, [handlePageChange]);

  const removeItem = useCallback((id: string | number) => {
    setItems((prev) => prev.filter((item) => getItemIdRef.current(item) !== id));
  }, []);

  const updateItem = useCallback((id: string | number, updater: (item: T) => T) => {
    setItems((prev) => prev.map((item) => (getItemIdRef.current(item) === id ? updater(item) : item)));
  }, []);

  return {
    items,
    hasMore,
    isInitialLoading: isLoading && items.length === 0,
    isLoadingMore: isLoading && items.length > 0,
    loadMore,
    reset,
    removeItem,
    updateItem,
  };
}
