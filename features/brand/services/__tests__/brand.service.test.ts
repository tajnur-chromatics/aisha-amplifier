/**
 * Tests for regenerateBrandDescription service function.
 *
 * These tests pin the API contract — correct URL path, query parameter casing,
 * and response parsing — so a bad refactor screams rather than silently passing.
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { api } from "@/services/api";
import { regenerateBrandDescription } from "../brand.service";

vi.mock("@/services/api", () => ({
  api: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  },
}));

const mockApi = api as unknown as { get: ReturnType<typeof vi.fn> };

afterEach(() => {
  vi.clearAllMocks();
});

describe("regenerateBrandDescription", () => {
  it("calls the correct endpoint with BrandId and BrandDesc query params", async () => {
    const brandId = 42;
    const brandDesc = "A premium coffee brand";
    const aiResponse = "A premium coffee brand that sources ethical beans";

    mockApi.get.mockResolvedValue({ data: aiResponse });

    const result = await regenerateBrandDescription(brandId, brandDesc);

    expect(mockApi.get).toHaveBeenCalledOnce();
    expect(mockApi.get).toHaveBeenCalledWith("/Brand/regenerate-brand-desc", {
      params: {
        BrandId: brandId,
        BrandDesc: brandDesc,
      },
    });
    expect(result).toBe(aiResponse);
  });

  it("passes empty string brandDesc when given an empty string", async () => {
    mockApi.get.mockResolvedValue({ data: "Generated description" });

    await regenerateBrandDescription(1, "");

    expect(mockApi.get).toHaveBeenCalledWith("/Brand/regenerate-brand-desc", {
      params: {
        BrandId: 1,
        BrandDesc: "",
      },
    });
  });

  it("returns the plain string response directly", async () => {
    const plainStringResponse = "This is a regenerated brand description";
    mockApi.get.mockResolvedValue({ data: plainStringResponse });

    const result = await regenerateBrandDescription(1, "original desc");

    expect(result).toBe(plainStringResponse);
    expect(typeof result).toBe("string");
  });

  it("propagates API errors", async () => {
    const error = new Error("Network error");
    mockApi.get.mockRejectedValue(error);

    await expect(regenerateBrandDescription(1, "desc")).rejects.toThrow("Network error");
  });

  it("propagates 400-level errors from bad parameters", async () => {
    const error = new Error("Request failed with status code 400");
    mockApi.get.mockRejectedValue(error);

    await expect(regenerateBrandDescription(1, "desc")).rejects.toThrow("400");
  });

  it("propagates 500-level server errors", async () => {
    const error = new Error("Request failed with status code 500");
    mockApi.get.mockRejectedValue(error);

    await expect(regenerateBrandDescription(1, "desc")).rejects.toThrow("500");
  });

  it("uses correct param casing (BrandId not brandId, BrandDesc not brandDesc)", async () => {
    mockApi.get.mockResolvedValue({ data: "result" });

    await regenerateBrandDescription(5, "test");

    const callArgs = mockApi.get.mock.calls[0];
    const params = callArgs[1].params;

    // Verify exact key names — this catches casing regressions
    expect(Object.keys(params)).toEqual(["BrandId", "BrandDesc"]);
    expect(params).not.toHaveProperty("brandId");
    expect(params).not.toHaveProperty("brandDesc");
  });
});
