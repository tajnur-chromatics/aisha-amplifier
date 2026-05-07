/**
 * Tests for useBulkDeleteAssets hook.
 *
 * Covers: successful deletion with cache invalidation, error handling
 * with toast notification, and pending state.
 */
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import React from "react";
import { toast } from "sonner";
import { beforeEach, describe, expect, it, vi } from "vitest";
import * as brandAssetService from "@/features/product-studio/services/brand-asset.service";
import { useBulkDeleteAssets } from "../use-brand-assets";

vi.mock("@/features/product-studio/services/brand-asset.service", () => ({
  bulkDeleteAssets: vi.fn(),
}));

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  const Wrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );

  Wrapper.displayName = "QueryClientWrapper";

  return Wrapper;
};

describe("useBulkDeleteAssets", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("calls bulkDeleteAssets with the given IDs on mutate", async () => {
    vi.mocked(brandAssetService.bulkDeleteAssets).mockResolvedValue({
      isSuccess: true,
      message: "Assets deleted",
    });

    const { result } = renderHook(() => useBulkDeleteAssets(1), {
      wrapper: createWrapper(),
    });

    result.current.mutate([10, 20, 30]);

    await waitFor(() => {
      expect(brandAssetService.bulkDeleteAssets).toHaveBeenCalledWith([10, 20, 30]);
    });
  });

  it("shows a success toast on successful deletion", async () => {
    vi.mocked(brandAssetService.bulkDeleteAssets).mockResolvedValue({
      isSuccess: true,
      message: "Assets deleted successfully",
    });

    const { result } = renderHook(() => useBulkDeleteAssets(1), {
      wrapper: createWrapper(),
    });

    result.current.mutate([1]);

    await waitFor(() => {
      expect(toast.success).toHaveBeenCalledWith("Assets deleted successfully");
    });
  });

  it("shows a fallback success toast when no message is returned", async () => {
    vi.mocked(brandAssetService.bulkDeleteAssets).mockResolvedValue({
      isSuccess: true,
      message: "",
    });

    const { result } = renderHook(() => useBulkDeleteAssets(1), {
      wrapper: createWrapper(),
    });

    result.current.mutate([1]);

    await waitFor(() => {
      expect(toast.success).toHaveBeenCalledWith("Assets deleted");
    });
  });

  it("shows an error toast when server returns isSuccess: false", async () => {
    vi.mocked(brandAssetService.bulkDeleteAssets).mockResolvedValue({
      isSuccess: false,
      message: "Some assets could not be deleted",
    });

    const { result } = renderHook(() => useBulkDeleteAssets(1), {
      wrapper: createWrapper(),
    });

    result.current.mutate([1]);

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith("Some assets could not be deleted");
    });
    expect(toast.success).not.toHaveBeenCalled();
  });

  it("shows a fallback error toast when isSuccess: false has no message", async () => {
    vi.mocked(brandAssetService.bulkDeleteAssets).mockResolvedValue({
      isSuccess: false,
      message: "",
    });

    const { result } = renderHook(() => useBulkDeleteAssets(1), {
      wrapper: createWrapper(),
    });

    result.current.mutate([1]);

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith("Some assets could not be deleted");
    });
  });

  it("shows an error toast on mutation failure", async () => {
    vi.mocked(brandAssetService.bulkDeleteAssets).mockRejectedValue(new Error("Something went wrong"));

    const { result } = renderHook(() => useBulkDeleteAssets(1), {
      wrapper: createWrapper(),
    });

    result.current.mutate([1]);

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith("Something went wrong");
    });
  });

  it("shows a fallback error toast when error has no message", async () => {
    vi.mocked(brandAssetService.bulkDeleteAssets).mockRejectedValue(null);

    const { result } = renderHook(() => useBulkDeleteAssets(1), {
      wrapper: createWrapper(),
    });

    result.current.mutate([1]);

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith("Failed to delete assets");
    });
  });

  it("sets isPending to true while mutation is in flight", async () => {
    let resolvePromise!: (value: { isSuccess: boolean; message: string }) => void;
    vi.mocked(brandAssetService.bulkDeleteAssets).mockReturnValue(
      new Promise((resolve) => {
        resolvePromise = resolve;
      }),
    );

    const { result } = renderHook(() => useBulkDeleteAssets(1), {
      wrapper: createWrapper(),
    });

    result.current.mutate([1]);

    await waitFor(() => {
      expect(result.current.isPending).toBe(true);
    });

    resolvePromise({ isSuccess: true, message: "Assets deleted" });

    await waitFor(() => {
      expect(result.current.isPending).toBe(false);
    });
  });

  it("invalidates the brand-assets query cache on success", async () => {
    vi.mocked(brandAssetService.bulkDeleteAssets).mockResolvedValue({
      isSuccess: true,
      message: "Deleted",
    });

    const queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
        mutations: { retry: false },
      },
    });

    // Seed the cache with a known query key
    const queryKey = ["brand-assets", { brandId: 5 }];
    queryClient.setQueryData(queryKey, { data: [], pagination: null });

    const Wrapper = ({ children }: { children: React.ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );
    Wrapper.displayName = "QueryClientWrapper";

    const { result } = renderHook(() => useBulkDeleteAssets(5), {
      wrapper: Wrapper,
    });

    expect(queryClient.getQueryState(queryKey)?.isInvalidated).toBeFalsy();

    result.current.mutate([1, 2, 3]);

    await waitFor(() => {
      // After invalidation, the cache entry is marked as invalidated
      expect(queryClient.getQueryState(queryKey)?.isInvalidated).toBe(true);
    });
  });
});
