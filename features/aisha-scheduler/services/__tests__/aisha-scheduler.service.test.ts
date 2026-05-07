/**
 * Aisha Scheduler Service Tests
 *
 * Why this matters:
 * - getAishaSchedulerById returns null for deleted schedulers instead of
 *   throwing. If this null-return breaks, every component that checks
 *   `if (!scheduler)` to show "deleted" state will crash instead.
 * - The 400 "No Data Found" check is string-exact. If the backend changes
 *   the message to "Not Found" or wraps it differently, deleted schedulers
 *   throw instead of returning null - breaking the scheduler detail page.
 * - getAishaSchedulers has a fallback for missing pagination headers.
 *   Unlike AishaConversationAPI (which crashes on missing headers), this
 *   service returns safe defaults. We test both paths.
 * - improveContent and publishInstantly return response.data.data (nested).
 *   If the response shape changes, they return undefined silently.
 */
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/services/api", () => ({
  api: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}));

vi.mock("@/utils/error", () => ({
  isAxiosError: vi.fn(),
}));

import { api } from "@/services/api";
import { isAxiosError } from "@/utils/error";
import {
  createAishaScheduler,
  deleteAishaScheduler,
  deletePublishedPost,
  getAishaSchedulerById,
  getAishaSchedulers,
  improveContent,
  publishInstantly,
  updateAishaScheduler,
} from "../aisha-scheduler.service";

describe("getAishaSchedulerById", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns scheduler data on success", async () => {
    const scheduler = { bentoSchedulerId: 42, status: "active" };
    vi.mocked(api.get).mockResolvedValue({ data: scheduler });

    const result = await getAishaSchedulerById(42);

    expect(api.get).toHaveBeenCalledWith("/AishaScheduler/42");
    expect(result).toEqual(scheduler);
  });

  it("returns null when backend returns 400 'No Data Found' (deleted scheduler)", async () => {
    const error = {
      response: { status: 400, data: "No Data Found" },
      message: "Request failed",
    };
    vi.mocked(api.get).mockRejectedValue(error);
    vi.mocked(isAxiosError).mockReturnValue(true);

    const result = await getAishaSchedulerById(999);

    expect(result).toBeNull();
  });

  it("throws for non-400 errors", async () => {
    const error = {
      response: { status: 500, data: "Internal Server Error" },
      message: "Server error",
    };
    vi.mocked(api.get).mockRejectedValue(error);
    vi.mocked(isAxiosError).mockReturnValue(true);

    await expect(getAishaSchedulerById(42)).rejects.toBe(error);
  });

  it("throws for 400 with different message (not 'No Data Found')", async () => {
    const error = {
      response: { status: 400, data: "Invalid request" },
      message: "Bad request",
    };
    vi.mocked(api.get).mockRejectedValue(error);
    vi.mocked(isAxiosError).mockReturnValue(true);

    await expect(getAishaSchedulerById(42)).rejects.toBe(error);
  });

  it("throws for non-Axios errors", async () => {
    const error = new TypeError("Cannot read property 'data' of undefined");
    vi.mocked(api.get).mockRejectedValue(error);
    vi.mocked(isAxiosError).mockReturnValue(false);

    await expect(getAishaSchedulerById(42)).rejects.toBe(error);
  });
});

describe("getAishaSchedulers", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("parses pagination header when present", async () => {
    const paginationData = {
      currentPage: 2,
      itemsPerPage: 10,
      totalItems: 50,
      totalPages: 5,
    };
    vi.mocked(api.get).mockResolvedValue({
      data: [{ bentoSchedulerId: 1 }],
      headers: { pagination: JSON.stringify(paginationData) },
    });

    const result = await getAishaSchedulers({ BrandId: 1 });

    expect(result.pagination).toEqual(paginationData);
    expect(result.data).toHaveLength(1);
  });

  it("returns safe default pagination when header is missing", async () => {
    vi.mocked(api.get).mockResolvedValue({
      data: [],
      headers: {},
    });

    const result = await getAishaSchedulers();

    // Should NOT throw (unlike AishaConversationAPI)
    expect(result.pagination).toEqual({
      currentPage: 1,
      itemsPerPage: 10,
      totalItems: 0,
      totalPages: 0,
    });
  });

  it("uses default page 1 and size 10 when no pagination params provided", async () => {
    vi.mocked(api.get).mockResolvedValue({
      data: [],
      headers: {
        pagination: JSON.stringify({ currentPage: 1, itemsPerPage: 10, totalItems: 0, totalPages: 0 }),
      },
    });

    await getAishaSchedulers({ BrandId: 1 });

    expect(api.get).toHaveBeenCalledWith("/AishaScheduler", {
      params: expect.objectContaining({
        PageNumber: 1,
        PageSize: 10,
      }),
    });
  });

  it("passes custom pagination params", async () => {
    vi.mocked(api.get).mockResolvedValue({
      data: [],
      headers: {
        pagination: JSON.stringify({ currentPage: 3, itemsPerPage: 20, totalItems: 100, totalPages: 5 }),
      },
    });

    await getAishaSchedulers({ BrandId: 1 }, { currentPage: 3, itemsPerPage: 20 });

    expect(api.get).toHaveBeenCalledWith("/AishaScheduler", {
      params: expect.objectContaining({
        PageNumber: 3,
        PageSize: 20,
        BrandId: 1,
      }),
    });
  });
});

describe("createAishaScheduler", () => {
  it("posts to correct endpoint and returns response data", async () => {
    const request = { brandId: "brand-1", scheduleName: "Weekly Post" };
    vi.mocked(api.post).mockResolvedValue({ data: { id: 99, isSuccess: true, data: "", message: "Created" } });

    const result = await createAishaScheduler(request as never);

    expect(api.post).toHaveBeenCalledWith("/AishaScheduler", request);
    expect(result.id).toBe(99);
  });
});

describe("updateAishaScheduler", () => {
  it("sends PUT request to correct endpoint", async () => {
    const request = { bentoSchedulerId: 42, scheduleName: "Updated" };
    vi.mocked(api.put).mockResolvedValue({});

    await updateAishaScheduler(request as never);

    expect(api.put).toHaveBeenCalledWith("/AishaScheduler", request);
  });
});

describe("deleteAishaScheduler", () => {
  it("sends DELETE request with scheduler ID in URL", async () => {
    vi.mocked(api.delete).mockResolvedValue({});

    await deleteAishaScheduler(42);

    expect(api.delete).toHaveBeenCalledWith("/AishaScheduler/42");
  });
});

describe("improveContent", () => {
  it("returns the nested data.data from response", async () => {
    vi.mocked(api.post).mockResolvedValue({
      data: { data: "Improved caption text here" },
    });

    const result = await improveContent({ bentoAIContentId: 1, prompt: "Make it better" } as never);

    expect(result).toBe("Improved caption text here");
    expect(api.post).toHaveBeenCalledWith("/AishaAIContent/improve", expect.anything());
  });
});

describe("publishInstantly", () => {
  it("returns the nested data.data from response on success", async () => {
    vi.mocked(api.post).mockResolvedValue({
      data: { id: 1, data: "Published successfully", isSuccess: true, message: "Published" },
    });

    const result = await publishInstantly({ bentoAIContentId: 1 } as never);

    expect(result).toBe("Published successfully");
    expect(api.post).toHaveBeenCalledWith("/AishaAIContent/PublishInstantly", expect.anything());
  });

  it("throws with API message when isSuccess is false", async () => {
    vi.mocked(api.post).mockResolvedValue({
      data: {
        id: 0,
        data: null,
        isSuccess: false,
        message: "The Page Is Disconnected From Brand. Select a Connected Page",
      },
    });

    await expect(publishInstantly({ bentoAIContentId: 1 } as never)).rejects.toThrow(
      "The Page Is Disconnected From Brand. Select a Connected Page",
    );
  });
});

describe("deletePublishedPost", () => {
  it("sends DELETE to social content deletion endpoint", async () => {
    vi.mocked(api.delete).mockResolvedValue({
      data: { id: 42, isSuccess: true, message: "Deleted" },
    });

    const result = await deletePublishedPost(42);

    expect(api.delete).toHaveBeenCalledWith("/SocialContentDeletion/post/42");
    expect(result.isSuccess).toBe(true);
  });
});
