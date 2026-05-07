import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import React from "react";
import { vi } from "vitest";
import * as clipService from "@/services/clip.service";
import { useClipSearch } from "../use-clip-search";

vi.mock("@/services/clip.service", async () => {
  const actual = await vi.importActual<typeof import("@/services/clip.service")>("@/services/clip.service");
  return { ...actual, getClips: vi.fn() };
});

const mockedGetClips = vi.mocked(clipService.getClips);

function wrapper({ children }: { children: React.ReactNode }) {
  const qc = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0, staleTime: 0 } },
  });
  return React.createElement(QueryClientProvider, { client: qc }, children);
}

beforeEach(() => {
  mockedGetClips.mockReset();
  mockedGetClips.mockResolvedValue({
    data: [],
    pagination: { currentPage: 1, itemsPerPage: 24, totalItems: 0, totalPages: 0 },
  });
});

describe("useClipSearch", () => {
  it("debounces the search input before firing the second query", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      const { rerender } = renderHook(({ search }) => useClipSearch({ search, pageNumber: 1, debounceMs: 300 }), {
        wrapper,
        initialProps: { search: "" },
      });

      // Initial render fires the query with empty search
      await waitFor(() => expect(mockedGetClips).toHaveBeenCalledTimes(1));
      expect(mockedGetClips.mock.calls[0][0]).toMatchObject({ search: undefined, pageNumber: 1, pageSize: 24 });

      // Type "ear" without advancing time — should NOT re-query
      rerender({ search: "ear" });
      rerender({ search: "earb" });
      rerender({ search: "earbu" });
      expect(mockedGetClips).toHaveBeenCalledTimes(1);

      // Advance debounce → single re-query with final value
      await act(async () => {
        vi.advanceTimersByTime(300);
      });
      await waitFor(() => expect(mockedGetClips).toHaveBeenCalledTimes(2));
      expect(mockedGetClips.mock.calls[1][0]).toMatchObject({ search: "earbu" });
    } finally {
      vi.useRealTimers();
    }
  });

  it("re-queries immediately when pageNumber changes", async () => {
    const { rerender } = renderHook(({ pageNumber }) => useClipSearch({ search: "", pageNumber, debounceMs: 300 }), {
      wrapper,
      initialProps: { pageNumber: 1 },
    });

    await waitFor(() => expect(mockedGetClips).toHaveBeenCalledTimes(1));
    expect(mockedGetClips.mock.calls[0][0]?.pageNumber).toBe(1);

    rerender({ pageNumber: 2 });
    await waitFor(() => expect(mockedGetClips).toHaveBeenCalledTimes(2));
    expect(mockedGetClips.mock.calls[1][0]?.pageNumber).toBe(2);
  });

  it("respects enabled=false (no fetch)", async () => {
    renderHook(() => useClipSearch({ search: "x", pageNumber: 1, enabled: false }), { wrapper });
    await new Promise((r) => setTimeout(r, 50));
    expect(mockedGetClips).not.toHaveBeenCalled();
  });

  it("forwards filter params to the service", async () => {
    renderHook(
      () =>
        useClipSearch({
          search: "",
          moods: "calm",
          contentRole: "demo",
          gender: "female",
          pageNumber: 3,
          pageSize: 12,
        }),
      { wrapper },
    );

    await waitFor(() => expect(mockedGetClips).toHaveBeenCalled());
    expect(mockedGetClips.mock.calls[0][0]).toMatchObject({
      moods: ["calm"],
      contentRole: "demo",
      gender: "female",
      pageNumber: 3,
      pageSize: 12,
    });
  });
});
