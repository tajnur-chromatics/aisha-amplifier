/**
 * Tests for bulkDeleteAssets service function.
 *
 * Pins the API contract - correct endpoint, request body format,
 * response parsing - so refactors break loudly rather than silently.
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { api } from "@/services/api";
import { bulkDeleteAssets } from "../brand-asset.service";

vi.mock("@/services/api", () => ({
  api: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  },
}));

const mockApi = api as unknown as { delete: ReturnType<typeof vi.fn> };

afterEach(() => {
  vi.clearAllMocks();
});

describe("bulkDeleteAssets", () => {
  const mockResponse = { isSuccess: true, message: "Assets deleted successfully" };

  it("calls DELETE /BrandAsset/bulk with the given IDs as request body", async () => {
    mockApi.delete.mockResolvedValue({ data: mockResponse });

    const ids = [1, 2, 3];
    const result = await bulkDeleteAssets(ids);

    expect(mockApi.delete).toHaveBeenCalledOnce();
    expect(mockApi.delete).toHaveBeenCalledWith("/BrandAsset/bulk", { data: ids });
    expect(result).toEqual(mockResponse);
  });

  it("handles a single ID correctly", async () => {
    mockApi.delete.mockResolvedValue({ data: mockResponse });

    const result = await bulkDeleteAssets([42]);

    expect(mockApi.delete).toHaveBeenCalledWith("/BrandAsset/bulk", { data: [42] });
    expect(result).toEqual(mockResponse);
  });

  it("sends an empty array when called with an empty array", async () => {
    mockApi.delete.mockResolvedValue({ data: mockResponse });

    const result = await bulkDeleteAssets([]);

    expect(mockApi.delete).toHaveBeenCalledWith("/BrandAsset/bulk", { data: [] });
    expect(result).toEqual(mockResponse);
  });

  it("returns MutationResponse with isSuccess false on API failure response", async () => {
    const failureResponse = { isSuccess: false, message: "Some assets could not be deleted" };
    mockApi.delete.mockResolvedValue({ data: failureResponse });

    const result = await bulkDeleteAssets([1]);

    expect(result.isSuccess).toBe(false);
    expect(result.message).toBe("Some assets could not be deleted");
  });

  it("propagates network errors", async () => {
    const error = new Error("Network error");
    mockApi.delete.mockRejectedValue(error);

    await expect(bulkDeleteAssets([1])).rejects.toThrow("Network error");
  });

  it("propagates server errors", async () => {
    const error = new Error("Request failed with status code 500");
    mockApi.delete.mockRejectedValue(error);

    await expect(bulkDeleteAssets([1])).rejects.toThrow("500");
  });
});
