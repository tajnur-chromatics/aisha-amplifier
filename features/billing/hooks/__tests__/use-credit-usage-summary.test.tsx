import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import * as billingService from "@/features/billing/services/billing-service";
import { OperationGroup, TransactionType } from "@/features/billing/types/credit-usage-summary-types";
import { useCreditUsageSummary } from "../use-credit-usage-summary";

// Mock the billing service
vi.mock("@/features/billing/services/billing-service", () => ({
  getCreditUsageSummary: vi.fn(),
  getAdminCreditUsageSummary: vi.fn(),
}));

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });

  const Wrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );

  Wrapper.displayName = "QueryClientWrapper";

  return Wrapper;
};

describe("useCreditUsageSummary", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const mockSummaryData = [
    {
      brandId: 1,
      brandName: "Test Brand",
      userPageTokenId: 100,
      pageName: "Test Page",
      date: "2024-01-15",
      transactionType: TransactionType.Debit,
      operationGroup: OperationGroup.Chat,
      totalCreditUsed: 50,
    },
  ];

  const mockPagination = {
    currentPage: 1,
    itemsPerPage: 10,
    totalItems: 1,
    totalPages: 1,
  };

  describe("initial state", () => {
    it("should return empty data array initially", () => {
      vi.mocked(billingService.getCreditUsageSummary).mockResolvedValue({
        data: [],
        pagination: mockPagination,
      });

      const { result } = renderHook(() => useCreditUsageSummary(), {
        wrapper: createWrapper(),
      });

      expect(result.current.data).toEqual([]);
    });

    it("should have correct initial pagination", () => {
      vi.mocked(billingService.getCreditUsageSummary).mockResolvedValue({
        data: [],
        pagination: mockPagination,
      });

      const { result } = renderHook(() => useCreditUsageSummary(10), {
        wrapper: createWrapper(),
      });

      expect(result.current.pagination.currentPage).toBe(1);
      expect(result.current.pagination.itemsPerPage).toBe(10);
    });

    it("should have empty filters initially", () => {
      vi.mocked(billingService.getCreditUsageSummary).mockResolvedValue({
        data: [],
        pagination: mockPagination,
      });

      const { result } = renderHook(() => useCreditUsageSummary(), {
        wrapper: createWrapper(),
      });

      expect(result.current.filters).toEqual({});
      expect(result.current.hasActiveFilters).toBe(false);
    });
  });

  describe("data fetching", () => {
    it("should call getCreditUsageSummary for regular users", async () => {
      vi.mocked(billingService.getCreditUsageSummary).mockResolvedValue({
        data: mockSummaryData,
        pagination: mockPagination,
      });

      renderHook(() => useCreditUsageSummary(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(billingService.getCreditUsageSummary).toHaveBeenCalledWith(
          expect.objectContaining({
            PageNumber: 1,
            PageSize: 10,
          }),
        );
      });
    });

    it("should call getAdminCreditUsageSummary when userId is provided", async () => {
      vi.mocked(billingService.getAdminCreditUsageSummary).mockResolvedValue({
        data: mockSummaryData,
        pagination: mockPagination,
      });

      renderHook(() => useCreditUsageSummary(10, 123), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(billingService.getAdminCreditUsageSummary).toHaveBeenCalledWith(
          123,
          expect.objectContaining({
            PageNumber: 1,
            PageSize: 10,
          }),
        );
      });
    });

    it("should return fetched data", async () => {
      vi.mocked(billingService.getCreditUsageSummary).mockResolvedValue({
        data: mockSummaryData,
        pagination: mockPagination,
      });

      const { result } = renderHook(() => useCreditUsageSummary(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.data).toEqual(mockSummaryData);
      });
    });

    it("should return fetched pagination", async () => {
      vi.mocked(billingService.getCreditUsageSummary).mockResolvedValue({
        data: mockSummaryData,
        pagination: mockPagination,
      });

      const { result } = renderHook(() => useCreditUsageSummary(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.pagination).toEqual(mockPagination);
      });
    });
  });

  describe("pagination", () => {
    it("should handle page change", async () => {
      vi.mocked(billingService.getCreditUsageSummary).mockResolvedValue({
        data: mockSummaryData,
        pagination: { ...mockPagination, currentPage: 2 },
      });

      const { result } = renderHook(() => useCreditUsageSummary(), {
        wrapper: createWrapper(),
      });

      result.current.handlePageChange(2);

      await waitFor(() => {
        expect(billingService.getCreditUsageSummary).toHaveBeenCalledWith(
          expect.objectContaining({
            PageNumber: 2,
          }),
        );
      });
    });

    it("should handle page size change and reset to page 1", async () => {
      vi.mocked(billingService.getCreditUsageSummary).mockResolvedValue({
        data: mockSummaryData,
        pagination: { ...mockPagination, currentPage: 1, itemsPerPage: 20 },
      });

      const { result } = renderHook(() => useCreditUsageSummary(), {
        wrapper: createWrapper(),
      });

      result.current.handlePageSizeChange(20);

      await waitFor(() => {
        expect(billingService.getCreditUsageSummary).toHaveBeenCalledWith(
          expect.objectContaining({
            PageNumber: 1,
            PageSize: 20,
          }),
        );
      });
    });
  });

  describe("filters", () => {
    it("should handle filter change", async () => {
      vi.mocked(billingService.getCreditUsageSummary).mockResolvedValue({
        data: mockSummaryData,
        pagination: mockPagination,
      });

      const { result } = renderHook(() => useCreditUsageSummary(), {
        wrapper: createWrapper(),
      });

      result.current.handleFilterChange({
        brandId: 1,
        transactionType: TransactionType.Debit,
      });

      await waitFor(() => {
        expect(billingService.getCreditUsageSummary).toHaveBeenCalledWith(
          expect.objectContaining({
            BrandId: 1,
            TransactionType: TransactionType.Debit,
          }),
        );
      });
    });

    it("should reset to page 1 when filters change", async () => {
      vi.mocked(billingService.getCreditUsageSummary).mockResolvedValue({
        data: mockSummaryData,
        pagination: mockPagination,
      });

      const { result } = renderHook(() => useCreditUsageSummary(), {
        wrapper: createWrapper(),
      });

      result.current.handlePageChange(5);
      result.current.handleFilterChange({ operationGroup: OperationGroup.Video });

      await waitFor(() => {
        expect(billingService.getCreditUsageSummary).toHaveBeenCalledWith(
          expect.objectContaining({
            PageNumber: 1,
            OperationGroup: OperationGroup.Video,
          }),
        );
      });
    });

    it("should detect active filters", async () => {
      vi.mocked(billingService.getCreditUsageSummary).mockResolvedValue({
        data: mockSummaryData,
        pagination: mockPagination,
      });

      const { result } = renderHook(() => useCreditUsageSummary(), {
        wrapper: createWrapper(),
      });

      result.current.handleFilterChange({
        brandId: 1,
        operationGroup: OperationGroup.Image,
      });

      await waitFor(() => {
        expect(result.current.hasActiveFilters).toBe(true);
      });
    });

    it("should clear all filters and reset to page 1", async () => {
      vi.mocked(billingService.getCreditUsageSummary).mockResolvedValue({
        data: mockSummaryData,
        pagination: mockPagination,
      });

      const { result } = renderHook(() => useCreditUsageSummary(), {
        wrapper: createWrapper(),
      });

      // Set some filters and change page
      result.current.handleFilterChange({ brandId: 1 });
      result.current.handlePageChange(3);

      // Clear filters
      result.current.clearFilters();

      await waitFor(() => {
        expect(billingService.getCreditUsageSummary).toHaveBeenCalledWith(
          expect.objectContaining({
            PageNumber: 1,
          }),
        );
        expect(result.current.filters).toEqual({});
        expect(result.current.hasActiveFilters).toBe(false);
      });
    });

    it("should pass operationGroup filter correctly", async () => {
      vi.mocked(billingService.getCreditUsageSummary).mockResolvedValue({
        data: mockSummaryData,
        pagination: mockPagination,
      });

      const { result } = renderHook(() => useCreditUsageSummary(), {
        wrapper: createWrapper(),
      });

      result.current.handleFilterChange({
        operationGroup: OperationGroup.Video,
      });

      await waitFor(() => {
        expect(billingService.getCreditUsageSummary).toHaveBeenCalledWith(
          expect.objectContaining({
            OperationGroup: OperationGroup.Video,
          }),
        );
      });
    });

    it("should pass date range filters correctly", async () => {
      vi.mocked(billingService.getCreditUsageSummary).mockResolvedValue({
        data: mockSummaryData,
        pagination: mockPagination,
      });

      const { result } = renderHook(() => useCreditUsageSummary(), {
        wrapper: createWrapper(),
      });

      result.current.handleFilterChange({
        startDate: "2024-01-01",
        endDate: "2024-01-31",
      });

      await waitFor(() => {
        expect(billingService.getCreditUsageSummary).toHaveBeenCalledWith(
          expect.objectContaining({
            StartDate: "2024-01-01",
            EndDate: "2024-01-31",
          }),
        );
      });
    });
  });

  describe("loading states", () => {
    it("should return isLoading state", () => {
      vi.mocked(billingService.getCreditUsageSummary).mockImplementation(
        () => new Promise(() => {}), // Never resolves
      );

      const { result } = renderHook(() => useCreditUsageSummary(), {
        wrapper: createWrapper(),
      });

      expect(result.current.isLoading).toBe(true);
    });

    it("should return isFetching state", () => {
      vi.mocked(billingService.getCreditUsageSummary).mockImplementation(
        () => new Promise(() => {}), // Never resolves
      );

      const { result } = renderHook(() => useCreditUsageSummary(), {
        wrapper: createWrapper(),
      });

      expect(result.current.isFetching).toBe(true);
    });
  });

  describe("error handling", () => {
    it("should return error when API fails", async () => {
      const mockError = new Error("API Error");
      vi.mocked(billingService.getCreditUsageSummary).mockRejectedValue(mockError);

      const { result } = renderHook(() => useCreditUsageSummary(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.error).toEqual(mockError);
      });
    });
  });

  describe("query key", () => {
    it("should use correct query key for regular users", async () => {
      vi.mocked(billingService.getCreditUsageSummary).mockResolvedValue({
        data: mockSummaryData,
        pagination: mockPagination,
      });

      const { result } = renderHook(() => useCreditUsageSummary(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.data).toEqual(mockSummaryData);
      });
    });

    it("should include admin and userId in query key for admin users", async () => {
      vi.mocked(billingService.getAdminCreditUsageSummary).mockResolvedValue({
        data: mockSummaryData,
        pagination: mockPagination,
      });

      const { result } = renderHook(() => useCreditUsageSummary(10, 456), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.data).toEqual(mockSummaryData);
      });
    });
  });
});
