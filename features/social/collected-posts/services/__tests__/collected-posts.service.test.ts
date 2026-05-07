/**
 * Tests for collectPageData, getCollectedPageData, analyzePageData.
 *
 * The real failure modes here are silent: wrong param casing goes through
 * TypeScript fine but produces a 400 at runtime; a missing await makes
 * the function return Promise<void> instead of void; a typo in the URL
 * path segment won't be caught by the mock unless we assert the exact call.
 *
 * These tests pin the contract so a bad refactor screams rather than silently
 * passing all existing tests.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "@/services/api";
import type { CollectedBrandData } from "../../types";
import { analyzePageData, collectPageData, getCollectedPageData } from "../collected-posts.service";

vi.mock("@/services/api", () => ({
  api: {
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  },
}));

const mockApi = api as jest.Mocked<typeof api>;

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

const makeCollectedData = (overrides: Partial<CollectedBrandData> = {}): CollectedBrandData => ({
  userPageTokenId: 123,
  pageName: "Test Page",
  instagramUsername: "testpage",
  platform: "facebook",
  loginMethod: "oauth",
  posts: [],
  ...overrides,
});

// ─── collectPageData ──────────────────────────────────────────────────────────

describe("collectPageData", () => {
  beforeEach(() => vi.clearAllMocks());
  afterEach(() => vi.clearAllMocks());

  it("POSTs to correct URL", async () => {
    mockApi.post.mockResolvedValueOnce({ data: {} });
    await collectPageData({ userPageTokenId: 1, platform: "facebook" });
    const [url] = mockApi.post.mock.calls[0];
    expect(url).toBe("/UserPageDataCollection/collect-page-data");
  });

  it("sends camelCase body keys - not PascalCase", async () => {
    mockApi.post.mockResolvedValueOnce({ data: {} });
    await collectPageData({ userPageTokenId: 42, platform: "instagram" });
    const [, body] = mockApi.post.mock.calls[0];
    // exact key names matter - backend rejects PascalCase
    expect(body).toHaveProperty("userPageTokenId", 42);
    expect(body).toHaveProperty("platform", "instagram");
    expect(body).not.toHaveProperty("UserPageTokenId");
    expect(body).not.toHaveProperty("Platform");
  });

  it("returns undefined (void) on success", async () => {
    mockApi.post.mockResolvedValueOnce({ data: { status: "queued" } });
    const result = await collectPageData({ userPageTokenId: 1, platform: "facebook" });
    // ignores response body - returns nothing
    expect(result).toBeUndefined();
  });

  it("calls API exactly once per invocation", async () => {
    mockApi.post.mockResolvedValue({ data: {} });
    await collectPageData({ userPageTokenId: 1, platform: "facebook" });
    expect(mockApi.post).toHaveBeenCalledTimes(1);
  });

  it.each(["facebook", "instagram", "tiktok"] as const)("accepts platform '%s'", async (platform) => {
    mockApi.post.mockResolvedValueOnce({ data: {} });
    await collectPageData({ userPageTokenId: 1, platform });
    expect(mockApi.post).toHaveBeenCalledWith("/UserPageDataCollection/collect-page-data", {
      userPageTokenId: 1,
      platform,
    });
  });

  it("propagates network errors without swallowing", async () => {
    mockApi.post.mockRejectedValueOnce(new Error("Network Error"));
    await expect(collectPageData({ userPageTokenId: 1, platform: "facebook" })).rejects.toThrow("Network Error");
  });

  it("propagates 400 validation errors", async () => {
    const err = Object.assign(new Error("400"), { response: { status: 400 } });
    mockApi.post.mockRejectedValueOnce(err);
    await expect(collectPageData({ userPageTokenId: 1, platform: "facebook" })).rejects.toThrow();
  });

  it("propagates 500 server errors", async () => {
    const err = Object.assign(new Error("500"), { response: { status: 500 } });
    mockApi.post.mockRejectedValueOnce(err);
    await expect(collectPageData({ userPageTokenId: 1, platform: "facebook" })).rejects.toThrow();
  });

  it("does not silently suppress rejection - same error object rethrown", async () => {
    const sentinel = new Error("__sentinel__");
    mockApi.post.mockRejectedValueOnce(sentinel);
    await expect(collectPageData({ userPageTokenId: 1, platform: "facebook" })).rejects.toBe(sentinel);
  });
});

// ─── getCollectedPageData ─────────────────────────────────────────────────────

describe("getCollectedPageData", () => {
  beforeEach(() => vi.clearAllMocks());
  afterEach(() => vi.clearAllMocks());

  it("GETs from correct URL", async () => {
    mockApi.get.mockResolvedValueOnce({ data: makeCollectedData() });
    await getCollectedPageData({ userPageTokenId: 1, platform: "facebook" });
    const [url] = mockApi.get.mock.calls[0];
    expect(url).toBe("/UserPageDataCollection/collected-page-data");
  });

  it("sends PascalCase query params - backend requires this casing", async () => {
    mockApi.get.mockResolvedValueOnce({ data: makeCollectedData() });
    await getCollectedPageData({ userPageTokenId: 99, platform: "instagram" });
    const [, config] = mockApi.get.mock.calls[0];
    expect(config?.params).toEqual({
      UserPageTokenId: 99,
      Platform: "instagram",
    });
    // assert wrong casing is NOT sent
    expect(config?.params).not.toHaveProperty("userPageTokenId");
    expect(config?.params).not.toHaveProperty("platform");
  });

  it("returns response.data directly", async () => {
    const data = makeCollectedData({ posts: [makePost()] });
    mockApi.get.mockResolvedValueOnce({ data });
    const result = await getCollectedPageData({ userPageTokenId: 1, platform: "facebook" });
    expect(result).toBe(data);
  });

  it("returns posts array faithfully without filtering or transforming", async () => {
    const posts = [
      makePost({ postId: "a", isTrainingEligible: true }),
      makePost({ postId: "b", isTrainingEligible: false }),
    ];
    mockApi.get.mockResolvedValueOnce({ data: makeCollectedData({ posts }) });
    const result = await getCollectedPageData({ userPageTokenId: 1, platform: "facebook" });
    expect(result.posts).toHaveLength(2);
    expect(result.posts[0].postId).toBe("a");
    expect(result.posts[1].postId).toBe("b");
  });

  it.each([
    "facebook",
    "instagram",
    "tiktok",
  ] as const)("accepts platform '%s' and passes it as Platform param", async (platform) => {
    mockApi.get.mockResolvedValueOnce({ data: makeCollectedData({ platform }) });
    await getCollectedPageData({ userPageTokenId: 1, platform });
    const [, config] = mockApi.get.mock.calls[0];
    expect(config?.params.Platform).toBe(platform);
  });

  it("passes through null response.data - no defensive default added", async () => {
    mockApi.get.mockResolvedValueOnce({ data: null });
    const result = await getCollectedPageData({ userPageTokenId: 1, platform: "facebook" });
    expect(result).toBeNull();
  });

  it("propagates 404 - caller decides how to handle missing data", async () => {
    const err = Object.assign(new Error("404"), { response: { status: 404 } });
    mockApi.get.mockRejectedValueOnce(err);
    await expect(getCollectedPageData({ userPageTokenId: 999, platform: "facebook" })).rejects.toThrow();
  });

  it("does not silently suppress rejection - same error object rethrown", async () => {
    const sentinel = new Error("__500__");
    mockApi.get.mockRejectedValueOnce(sentinel);
    await expect(getCollectedPageData({ userPageTokenId: 1, platform: "facebook" })).rejects.toBe(sentinel);
  });

  it("does not call API more than once per invocation", async () => {
    mockApi.get.mockResolvedValueOnce({ data: makeCollectedData() });
    await getCollectedPageData({ userPageTokenId: 1, platform: "facebook" });
    expect(mockApi.get).toHaveBeenCalledTimes(1);
  });
});

// ─── analyzePageData ──────────────────────────────────────────────────────────

describe("analyzePageData", () => {
  beforeEach(() => vi.clearAllMocks());
  afterEach(() => vi.clearAllMocks());

  it("POSTs to correct URL", async () => {
    mockApi.post.mockResolvedValueOnce({ data: {} });
    await analyzePageData({ userPageTokenId: 1, platform: "facebook" });
    const [url] = mockApi.post.mock.calls[0];
    expect(url).toBe("/UserPageDataCollection/analyze-page-data");
  });

  it("sends camelCase body keys - not PascalCase", async () => {
    mockApi.post.mockResolvedValueOnce({ data: {} });
    await analyzePageData({ userPageTokenId: 7, platform: "tiktok" });
    const [, body] = mockApi.post.mock.calls[0];
    expect(body).toHaveProperty("userPageTokenId", 7);
    expect(body).toHaveProperty("platform", "tiktok");
    expect(body).not.toHaveProperty("UserPageTokenId");
    expect(body).not.toHaveProperty("Platform");
  });

  it("returns undefined (void) on success - ignores response body", async () => {
    mockApi.post.mockResolvedValueOnce({ data: { jobId: "abc-123" } });
    const result = await analyzePageData({ userPageTokenId: 1, platform: "facebook" });
    expect(result).toBeUndefined();
  });

  it("calls API exactly once per invocation", async () => {
    mockApi.post.mockResolvedValue({ data: {} });
    await analyzePageData({ userPageTokenId: 1, platform: "facebook" });
    expect(mockApi.post).toHaveBeenCalledTimes(1);
  });

  it.each(["facebook", "instagram", "tiktok"] as const)("accepts platform '%s'", async (platform) => {
    mockApi.post.mockResolvedValueOnce({ data: {} });
    await analyzePageData({ userPageTokenId: 1, platform });
    expect(mockApi.post).toHaveBeenCalledWith("/UserPageDataCollection/analyze-page-data", {
      userPageTokenId: 1,
      platform,
    });
  });

  it("propagates network errors without swallowing", async () => {
    mockApi.post.mockRejectedValueOnce(new Error("Network Error"));
    await expect(analyzePageData({ userPageTokenId: 1, platform: "facebook" })).rejects.toThrow("Network Error");
  });

  it("propagates 409 conflict (analysis in progress) - callers must handle this", async () => {
    const err = Object.assign(new Error("409"), { response: { status: 409 } });
    mockApi.post.mockRejectedValueOnce(err);
    await expect(analyzePageData({ userPageTokenId: 1, platform: "facebook" })).rejects.toThrow();
  });

  it("does not silently suppress rejection - same error object rethrown", async () => {
    const sentinel = new Error("__sentinel__");
    mockApi.post.mockRejectedValueOnce(sentinel);
    await expect(analyzePageData({ userPageTokenId: 1, platform: "facebook" })).rejects.toBe(sentinel);
  });

  it("propagates timeout errors", async () => {
    mockApi.post.mockRejectedValueOnce(new Error("timeout of 30000ms exceeded"));
    await expect(analyzePageData({ userPageTokenId: 1, platform: "facebook" })).rejects.toThrow("timeout");
  });
});
