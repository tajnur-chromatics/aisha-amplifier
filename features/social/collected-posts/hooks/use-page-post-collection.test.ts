/**
 * Tests for usePagePostCollection.
 *
 * The three hardest bugs to catch in this hook:
 *
 * 1. Auto-trigger fires more than once. The hasAutoTriggered guard exists
 *    precisely because without it a query that keeps returning empty posts
 *    (e.g. during polling) would hammer collectPageData on every render cycle.
 *
 * 2. submitAndAnalyze sends wrong eligibility diff. The diff logic only sends
 *    posts whose state *changed*. A bug here silently resets eligible posts
 *    to ineligible or vice-versa without any API error.
 *
 * 3. submitAndAnalyze skips postTrainingEligibility when no changes, but still
 *    calls analyzePageData. If the condition is reversed the analysis never runs
 *    when all posts are unchanged.
 */
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import React from "react";
import { toast } from "sonner";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  analyzePageData,
  collectPageData,
  getCollectedPageData,
  postTrainingEligibility,
} from "@/features/social/collected-posts/services/collected-posts.service";
import type { CollectedBrandData } from "@/features/social/collected-posts/types";

import { usePagePostCollection } from "./use-page-post-collection";

vi.mock("@/features/social/collected-posts/services/collected-posts.service", () => ({
  collectPageData: vi.fn(),
  getCollectedPageData: vi.fn(),
  analyzePageData: vi.fn(),
  postTrainingEligibility: vi.fn(),
}));

const mockGetCollectedPageData = vi.mocked(getCollectedPageData);
const mockCollectPageData = vi.mocked(collectPageData);
const mockAnalyzePageData = vi.mocked(analyzePageData);
const mockPostTrainingEligibility = vi.mocked(postTrainingEligibility);

// ─── Helpers ──────────────────────────────────────────────────────────────────

const makePost = (overrides: Partial<CollectedBrandData["posts"][0]> = {}): CollectedBrandData["posts"][0] => ({
  platformId: 1,
  platform: "facebook",
  postId: "post_1",
  content: "Test content",
  mediaUrl: "https://example.com/img.jpg",
  type: "photo",
  postedOn: "2024-01-01T00:00:00Z",
  permalink: "https://facebook.com/1",
  comments: [],
  isTrainingEligible: false,
  ...overrides,
});

const makeData = (posts: CollectedBrandData["posts"] = []): CollectedBrandData => ({
  userPageTokenId: 10,
  pageName: "My Page",
  instagramUsername: "mypage",
  platform: "facebook",
  loginMethod: "oauth",
  posts,
});

// Fresh QueryClient per test - prevents cache bleed between tests
const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: 0 },
      mutations: { retry: false },
    },
  });
  function Wrapper({ children }: { children: React.ReactNode }) {
    return React.createElement(QueryClientProvider, { client: queryClient }, children);
  }
  return Wrapper;
};

const defaultArgs = { userPageTokenId: 10, platform: "facebook" as const };

// ─── Disabled state ───────────────────────────────────────────────────────────

describe("disabled state", () => {
  beforeEach(() => vi.clearAllMocks());
  afterEach(() => vi.clearAllMocks());

  it("does not call getCollectedPageData when userPageTokenId is null", () => {
    renderHook(() => usePagePostCollection({ userPageTokenId: null, platform: "facebook" }), {
      wrapper: createWrapper(),
    });
    expect(mockGetCollectedPageData).not.toHaveBeenCalled();
  });

  it("does not call getCollectedPageData when platform is null", () => {
    renderHook(() => usePagePostCollection({ userPageTokenId: 10, platform: null }), { wrapper: createWrapper() });
    expect(mockGetCollectedPageData).not.toHaveBeenCalled();
  });

  it("does not call getCollectedPageData when both are null", () => {
    renderHook(() => usePagePostCollection({ userPageTokenId: null, platform: null }), { wrapper: createWrapper() });
    expect(mockGetCollectedPageData).not.toHaveBeenCalled();
  });

  it("does not auto-trigger collection when disabled", async () => {
    renderHook(() => usePagePostCollection({ userPageTokenId: null, platform: "facebook" }), {
      wrapper: createWrapper(),
    });
    // Flush microtasks and pending effects without relying on wall-clock time
    await act(async () => {});
    expect(mockCollectPageData).not.toHaveBeenCalled();
  });

  it("submitAndAnalyze returns false immediately when disabled", async () => {
    const { result } = renderHook(() => usePagePostCollection({ userPageTokenId: null, platform: "facebook" }), {
      wrapper: createWrapper(),
    });
    const returnValue = await act(() => result.current.submitAndAnalyze());
    expect(returnValue).toBe(false);
    expect(mockAnalyzePageData).not.toHaveBeenCalled();
  });

  it("returns empty posts array when disabled", () => {
    const { result } = renderHook(() => usePagePostCollection({ userPageTokenId: null, platform: "facebook" }), {
      wrapper: createWrapper(),
    });
    expect(result.current.posts).toEqual([]);
    expect(result.current.hasPosts).toBe(false);
  });
});

// ─── Query behaviour ──────────────────────────────────────────────────────────

describe("query behaviour", () => {
  beforeEach(() => vi.clearAllMocks());
  afterEach(() => vi.clearAllMocks());

  it("calls getCollectedPageData with correct args when enabled", async () => {
    mockGetCollectedPageData.mockResolvedValueOnce(makeData());
    renderHook(() => usePagePostCollection(defaultArgs), { wrapper: createWrapper() });
    await waitFor(() => expect(mockGetCollectedPageData).toHaveBeenCalledTimes(1));
    expect(mockGetCollectedPageData).toHaveBeenCalledWith({
      userPageTokenId: 10,
      platform: "facebook",
    });
  });

  it("exposes posts from query response", async () => {
    const posts = [makePost({ postId: "p1" }), makePost({ postId: "p2" })];
    mockGetCollectedPageData.mockResolvedValueOnce(makeData(posts));
    const { result } = renderHook(() => usePagePostCollection(defaultArgs), {
      wrapper: createWrapper(),
    });
    await waitFor(() => expect(result.current.posts).toHaveLength(2));
    expect(result.current.hasPosts).toBe(true);
  });

  it("exposes empty posts when response has none", async () => {
    mockGetCollectedPageData.mockResolvedValueOnce(makeData([]));
    const { result } = renderHook(() => usePagePostCollection(defaultArgs), {
      wrapper: createWrapper(),
    });
    // wait for loading to finish
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.posts).toEqual([]);
    expect(result.current.hasPosts).toBe(false);
  });

  it("sets isError when query rejects", async () => {
    mockGetCollectedPageData.mockRejectedValueOnce(new Error("500"));
    const { result } = renderHook(() => usePagePostCollection(defaultArgs), {
      wrapper: createWrapper(),
    });
    await waitFor(() => expect(result.current.isError).toBe(true));
  });
});

// ─── Auto-trigger ─────────────────────────────────────────────────────────────

describe("auto-trigger collection on empty posts", () => {
  beforeEach(() => vi.clearAllMocks());
  afterEach(() => vi.clearAllMocks());

  it("calls collectPageData once when query resolves with empty posts", async () => {
    mockGetCollectedPageData.mockResolvedValue(makeData([]));
    mockCollectPageData.mockResolvedValue(undefined);
    renderHook(() => usePagePostCollection(defaultArgs), { wrapper: createWrapper() });
    await waitFor(() => expect(mockCollectPageData).toHaveBeenCalledTimes(1));
    expect(mockCollectPageData).toHaveBeenCalledWith({
      userPageTokenId: 10,
      platform: "facebook",
    });
  });

  it("auto-triggers only once even when posts remain empty after collection", async () => {
    // Query always returns empty - without the hasAutoTriggered guard this would loop
    mockGetCollectedPageData.mockResolvedValue(makeData([]));
    mockCollectPageData.mockResolvedValue(undefined);
    const { result } = renderHook(() => usePagePostCollection(defaultArgs), {
      wrapper: createWrapper(),
    });
    await waitFor(() => expect(mockCollectPageData).toHaveBeenCalledTimes(1));
    // Drain pending effects and query invalidation from the collect mutation onSuccess
    await act(async () => {});
    // isAutoCollecting flipping back to false is a reliable signal all async work settled
    await waitFor(() => expect(result.current.isAutoCollecting).toBe(false));
    expect(mockCollectPageData).toHaveBeenCalledTimes(1);
  });

  it("does NOT auto-trigger when posts exist", async () => {
    mockGetCollectedPageData.mockResolvedValue(makeData([makePost()]));
    const { result } = renderHook(() => usePagePostCollection(defaultArgs), { wrapper: createWrapper() });
    // Wait until data has fully loaded - posts.length > 0 so auto-trigger condition is false
    await waitFor(() => expect(result.current.hasPosts).toBe(true));
    expect(mockCollectPageData).not.toHaveBeenCalled();
  });

  it("does NOT auto-trigger when query errors", async () => {
    mockGetCollectedPageData.mockRejectedValue(new Error("500"));
    const { result } = renderHook(() => usePagePostCollection(defaultArgs), { wrapper: createWrapper() });
    // Wait for error state - isError:true means !isError condition is false, guard holds
    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(mockCollectPageData).not.toHaveBeenCalled();
  });

  it("shows error toast when collectPageData mutation fails", async () => {
    mockGetCollectedPageData.mockResolvedValue(makeData([]));
    mockCollectPageData.mockRejectedValue(new Error("Network Error"));
    renderHook(() => usePagePostCollection(defaultArgs), { wrapper: createWrapper() });
    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith("We couldn't start post collection. Please try again."),
    );
  });

  it("isAutoCollecting is true while auto-triggered mutation is pending", async () => {
    let resolveCollect!: () => void;
    mockGetCollectedPageData.mockResolvedValue(makeData([]));
    mockCollectPageData.mockReturnValue(
      new Promise<void>((res) => {
        resolveCollect = res;
      }),
    );
    const { result } = renderHook(() => usePagePostCollection(defaultArgs), {
      wrapper: createWrapper(),
    });
    await waitFor(() => expect(result.current.isAutoCollecting).toBe(true));
    act(() => resolveCollect());
    await waitFor(() => expect(result.current.isAutoCollecting).toBe(false));
  });
});

// ─── Selection state ──────────────────────────────────────────────────────────

describe("selection state", () => {
  beforeEach(() => vi.clearAllMocks());
  afterEach(() => vi.clearAllMocks());

  const eligiblePost = makePost({ postId: "p1", platformId: 1, platform: "facebook", isTrainingEligible: true });
  const ineligiblePost = makePost({ postId: "p2", platformId: 2, platform: "facebook", isTrainingEligible: false });

  it("initializes selectedPostIds from posts with isTrainingEligible: true", async () => {
    mockGetCollectedPageData.mockResolvedValue(makeData([eligiblePost, ineligiblePost]));
    const { result } = renderHook(() => usePagePostCollection(defaultArgs), {
      wrapper: createWrapper(),
    });
    // Wait for data to load and selection to initialize
    await waitFor(() => expect(result.current.selectedPostIds).toHaveLength(1));
    expect(result.current.selectedPostIds).toContain("facebook-1-p1");
    expect(result.current.selectedPostIds).not.toContain("facebook-2-p2");
  });

  it("does not include ineligible posts in initial selection", async () => {
    const allIneligible = [
      makePost({ postId: "a", isTrainingEligible: false }),
      makePost({ postId: "b", isTrainingEligible: false }),
    ];
    mockGetCollectedPageData.mockResolvedValue(makeData(allIneligible));
    const { result } = renderHook(() => usePagePostCollection(defaultArgs), {
      wrapper: createWrapper(),
    });
    // Wait for posts to load - with all-ineligible posts, queuedPostIds is empty
    await waitFor(() => expect(result.current.posts).toHaveLength(2));
    // Drain the sync effect that initializes selectedPostIds from queuedPostIds
    await act(async () => {});
    expect(result.current.selectedPostIds).toHaveLength(0);
  });

  it("togglePostSelection adds an unselected post", async () => {
    mockGetCollectedPageData.mockResolvedValue(makeData([ineligiblePost]));
    const { result } = renderHook(() => usePagePostCollection(defaultArgs), {
      wrapper: createWrapper(),
    });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    act(() => result.current.togglePostSelection("facebook-2-p2"));
    expect(result.current.selectedPostIds).toContain("facebook-2-p2");
  });

  it("togglePostSelection removes an already-selected post", async () => {
    mockGetCollectedPageData.mockResolvedValue(makeData([eligiblePost]));
    const { result } = renderHook(() => usePagePostCollection(defaultArgs), {
      wrapper: createWrapper(),
    });
    await waitFor(() => expect(result.current.selectedPostIds).toContain("facebook-1-p1"));
    act(() => result.current.togglePostSelection("facebook-1-p1"));
    expect(result.current.selectedPostIds).not.toContain("facebook-1-p1");
  });

  it("selectAll includes every post regardless of eligibility", async () => {
    const posts = [eligiblePost, ineligiblePost];
    mockGetCollectedPageData.mockResolvedValue(makeData(posts));
    const { result } = renderHook(() => usePagePostCollection(defaultArgs), {
      wrapper: createWrapper(),
    });
    await waitFor(() => expect(result.current.posts).toHaveLength(2));
    act(() => result.current.selectAll());
    expect(result.current.selectedPostIds).toContain("facebook-1-p1");
    expect(result.current.selectedPostIds).toContain("facebook-2-p2");
    expect(result.current.selectedPostIds).toHaveLength(2);
  });

  it("clearSelection empties the selection completely", async () => {
    mockGetCollectedPageData.mockResolvedValue(makeData([eligiblePost]));
    const { result } = renderHook(() => usePagePostCollection(defaultArgs), {
      wrapper: createWrapper(),
    });
    await waitFor(() => expect(result.current.selectedPostIds).toHaveLength(1));
    act(() => result.current.clearSelection());
    expect(result.current.selectedPostIds).toHaveLength(0);
  });
});

// ─── submitAndAnalyze ─────────────────────────────────────────────────────────

describe("submitAndAnalyze", () => {
  beforeEach(() => vi.clearAllMocks());
  afterEach(() => vi.clearAllMocks());

  const queuedPost = makePost({ postId: "q1", platformId: 10, platform: "facebook", isTrainingEligible: true });
  const unqueuedPost = makePost({ postId: "u1", platformId: 20, platform: "facebook", isTrainingEligible: false });

  it("does not send eligibility patch when no posts changed state", async () => {
    // All posts match their existing state - no diff
    mockGetCollectedPageData.mockResolvedValue(makeData([queuedPost, unqueuedPost]));
    mockAnalyzePageData.mockResolvedValue(undefined);
    const { result } = renderHook(() => usePagePostCollection(defaultArgs), {
      wrapper: createWrapper(),
    });
    await waitFor(() => expect(result.current.selectedPostIds).toContain("facebook-10-q1"));
    // selection already matches queued state - no deselection
    await act(() => result.current.submitAndAnalyze());
    expect(mockPostTrainingEligibility).not.toHaveBeenCalled();
    expect(mockAnalyzePageData).toHaveBeenCalledTimes(1);
  });

  it("sends isTrainingEligible:true for newly selected posts", async () => {
    // unqueuedPost starts ineligible; user selects it
    mockGetCollectedPageData.mockResolvedValue(makeData([unqueuedPost]));
    mockPostTrainingEligibility.mockResolvedValue(undefined);
    mockAnalyzePageData.mockResolvedValue(undefined);
    const { result } = renderHook(() => usePagePostCollection(defaultArgs), {
      wrapper: createWrapper(),
    });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    act(() => result.current.togglePostSelection("facebook-20-u1"));
    await act(() => result.current.submitAndAnalyze());
    expect(mockPostTrainingEligibility).toHaveBeenCalledWith([
      {
        platform: "facebook",
        platformId: 20,
        postId: "u1",
        isTrainingEligible: true,
      },
    ]);
  });

  it("sends isTrainingEligible:false for deselected posts", async () => {
    // queuedPost starts eligible; user deselects it
    mockGetCollectedPageData.mockResolvedValue(makeData([queuedPost]));
    mockPostTrainingEligibility.mockResolvedValue(undefined);
    mockAnalyzePageData.mockResolvedValue(undefined);
    const { result } = renderHook(() => usePagePostCollection(defaultArgs), {
      wrapper: createWrapper(),
    });
    await waitFor(() => expect(result.current.selectedPostIds).toContain("facebook-10-q1"));
    act(() => result.current.togglePostSelection("facebook-10-q1"));
    await act(() => result.current.submitAndAnalyze());
    expect(mockPostTrainingEligibility).toHaveBeenCalledWith([
      {
        platform: "facebook",
        platformId: 10,
        postId: "q1",
        isTrainingEligible: false,
      },
    ]);
  });

  it("does NOT send unchanged posts in the eligibility payload", async () => {
    // queuedPost stays selected, unqueuedPost stays deselected - neither changes
    const posts = [queuedPost, unqueuedPost];
    mockGetCollectedPageData.mockResolvedValue(makeData(posts));
    mockPostTrainingEligibility.mockResolvedValue(undefined);
    mockAnalyzePageData.mockResolvedValue(undefined);
    const { result } = renderHook(() => usePagePostCollection(defaultArgs), {
      wrapper: createWrapper(),
    });
    await waitFor(() => expect(result.current.selectedPostIds).toContain("facebook-10-q1"));
    // no toggle - leave selection as-is
    await act(() => result.current.submitAndAnalyze());
    // no changes = no patch call
    expect(mockPostTrainingEligibility).not.toHaveBeenCalled();
  });

  it("always calls analyzePageData even when no eligibility changes", async () => {
    mockGetCollectedPageData.mockResolvedValue(makeData([queuedPost]));
    mockAnalyzePageData.mockResolvedValue(undefined);
    const { result } = renderHook(() => usePagePostCollection(defaultArgs), {
      wrapper: createWrapper(),
    });
    await waitFor(() => expect(result.current.selectedPostIds).toHaveLength(1));
    await act(() => result.current.submitAndAnalyze());
    expect(mockAnalyzePageData).toHaveBeenCalledWith({
      userPageTokenId: 10,
      platform: "facebook",
    });
  });

  it("invalidates brand queries when brandId provided", async () => {
    mockGetCollectedPageData.mockResolvedValue(makeData([queuedPost]));
    mockAnalyzePageData.mockResolvedValue(undefined);
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    });
    const spy = vi.spyOn(queryClient, "invalidateQueries");
    function Wrapper({ children }: { children: React.ReactNode }) {
      return React.createElement(QueryClientProvider, { client: queryClient }, children);
    }
    const { result } = renderHook(() => usePagePostCollection({ ...defaultArgs, brandId: 99 }), { wrapper: Wrapper });
    await waitFor(() => expect(result.current.selectedPostIds).toHaveLength(1));
    await act(() => result.current.submitAndAnalyze());
    const keys = spy.mock.calls.map((c) => (c[0] as { queryKey: unknown })?.queryKey);
    expect(keys).toContainEqual(["brand", 99, "onboarding-status"]);
    expect(keys).toContainEqual(["brand", 99, "data-collection-status"]);
  });

  it("does NOT invalidate brand queries when brandId is absent", async () => {
    mockGetCollectedPageData.mockResolvedValue(makeData([queuedPost]));
    mockAnalyzePageData.mockResolvedValue(undefined);
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    });
    const spy = vi.spyOn(queryClient, "invalidateQueries");
    function Wrapper({ children }: { children: React.ReactNode }) {
      return React.createElement(QueryClientProvider, { client: queryClient }, children);
    }
    const { result } = renderHook(() => usePagePostCollection(defaultArgs), { wrapper: Wrapper });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    await act(() => result.current.submitAndAnalyze());
    const keys = spy.mock.calls.map((c) => (c[0] as { queryKey: unknown })?.queryKey);
    const brandKeys = keys.filter(
      (k) =>
        Array.isArray(k) && k[0] === "brand" && (k[2] === "onboarding-status" || k[2] === "data-collection-status"),
    );
    expect(brandKeys).toHaveLength(0);
  });

  it("returns true on success", async () => {
    mockGetCollectedPageData.mockResolvedValue(makeData([queuedPost]));
    mockAnalyzePageData.mockResolvedValue(undefined);
    const { result } = renderHook(() => usePagePostCollection(defaultArgs), {
      wrapper: createWrapper(),
    });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    const returnValue = await act(() => result.current.submitAndAnalyze());
    expect(returnValue).toBe(true);
  });

  it("shows success toast on success", async () => {
    mockGetCollectedPageData.mockResolvedValue(makeData([queuedPost]));
    mockAnalyzePageData.mockResolvedValue(undefined);
    const { result } = renderHook(() => usePagePostCollection(defaultArgs), {
      wrapper: createWrapper(),
    });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    await act(() => result.current.submitAndAnalyze());
    expect(toast.success).toHaveBeenCalledWith("Analysis started. We'll notify you when it's ready.");
  });

  it("returns false and shows error toast when analyzePageData throws", async () => {
    mockGetCollectedPageData.mockResolvedValue(makeData([queuedPost]));
    mockAnalyzePageData.mockRejectedValue(new Error("500"));
    const { result } = renderHook(() => usePagePostCollection(defaultArgs), {
      wrapper: createWrapper(),
    });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    const returnValue = await act(() => result.current.submitAndAnalyze());
    expect(returnValue).toBe(false);
    expect(toast.error).toHaveBeenCalledWith("We couldn't submit your selection. Please try again.");
    expect(toast.success).not.toHaveBeenCalled();
  });

  it("returns false and shows error toast when postTrainingEligibility throws", async () => {
    mockGetCollectedPageData.mockResolvedValue(makeData([unqueuedPost]));
    mockPostTrainingEligibility.mockRejectedValue(new Error("422"));
    const { result } = renderHook(() => usePagePostCollection(defaultArgs), {
      wrapper: createWrapper(),
    });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    // Select the unqueued post to force a patch call
    act(() => result.current.togglePostSelection("facebook-20-u1"));
    const returnValue = await act(() => result.current.submitAndAnalyze());
    expect(returnValue).toBe(false);
    expect(toast.error).toHaveBeenCalledWith("We couldn't submit your selection. Please try again.");
  });

  it("isSubmitting is true during the call and false after", async () => {
    let resolveAnalyze!: () => void;
    mockGetCollectedPageData.mockResolvedValue(makeData([queuedPost]));
    mockAnalyzePageData.mockReturnValue(
      new Promise<void>((res) => {
        resolveAnalyze = res;
      }),
    );
    const { result } = renderHook(() => usePagePostCollection(defaultArgs), {
      wrapper: createWrapper(),
    });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    // kick off submit without awaiting
    act(() => {
      void result.current.submitAndAnalyze();
    });
    await waitFor(() => expect(result.current.isSubmitting).toBe(true));
    act(() => resolveAnalyze());
    await waitFor(() => expect(result.current.isSubmitting).toBe(false));
  });

  it("analyzePageData receives exact userPageTokenId and platform", async () => {
    mockGetCollectedPageData.mockResolvedValue(makeData());
    mockAnalyzePageData.mockResolvedValue(undefined);
    const { result } = renderHook(() => usePagePostCollection({ userPageTokenId: 77, platform: "tiktok" }), {
      wrapper: createWrapper(),
    });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    await act(() => result.current.submitAndAnalyze());
    expect(mockAnalyzePageData).toHaveBeenCalledWith({
      userPageTokenId: 77,
      platform: "tiktok",
    });
  });
});
