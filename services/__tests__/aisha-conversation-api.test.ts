/**
 * AishaConversationAPI Service Tests
 *
 * Why this matters:
 * - getConversations parses a pagination header via JSON.parse with NO
 *   try/catch. If the backend changes the header format or omits it,
 *   this call throws and every chat list in the app breaks.
 * - The pagination validation checks for currentPage and totalPages
 *   being numbers, but if the header is entirely missing, JSON.parse
 *   on undefined/null throws before we even get to validation.
 * - createConversation passes conversationTitle as null. If someone
 *   changes this to undefined, the field gets omitted from the JSON
 *   body and the backend rejects the request.
 * - updateConversation accepts optional status. The request body
 *   includes status as undefined when not provided - if the backend
 *   treats undefined differently from missing, this causes bugs.
 */
import { beforeEach, describe, expect, it, vi } from "vitest";

// Mock the api module
vi.mock("@/services/api", () => ({
  api: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}));

import { api } from "@/services/api";
import { AishaConversationAPI } from "../aisha-conversation-api";

describe("AishaConversationAPI", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("getConversations", () => {
    it("passes correct params to API", async () => {
      vi.mocked(api.get).mockResolvedValue({
        data: [],
        headers: {
          pagination: JSON.stringify({
            currentPage: 1,
            itemsPerPage: 15,
            totalItems: 0,
            totalPages: 1,
          }),
        },
      });

      await AishaConversationAPI.getConversations("brand-123", 2, 10);

      expect(api.get).toHaveBeenCalledWith("/AishaConversation", {
        params: {
          BrandId: "brand-123",
          PageNumber: 2,
          PageSize: 10,
        },
      });
    });

    it("parses valid pagination header correctly", async () => {
      vi.mocked(api.get).mockResolvedValue({
        data: [{ mustardConversationId: 1 }],
        headers: {
          pagination: JSON.stringify({
            currentPage: 1,
            itemsPerPage: 15,
            totalItems: 42,
            totalPages: 3,
          }),
        },
      });

      const result = await AishaConversationAPI.getConversations("brand-123");

      expect(result.pagination).toEqual({
        currentPage: 1,
        itemsPerPage: 15,
        totalItems: 42,
        totalPages: 3,
      });
      expect(result.data).toHaveLength(1);
    });

    it("sets pagination to null when header has unexpected shape", async () => {
      const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

      vi.mocked(api.get).mockResolvedValue({
        data: [],
        headers: {
          // currentPage is a string, not a number
          pagination: JSON.stringify({
            currentPage: "1",
            totalPages: "3",
          }),
        },
      });

      const result = await AishaConversationAPI.getConversations("brand-123");

      // Should log error about unexpected shape
      expect(consoleSpy).toHaveBeenCalledWith("Unexpected pagination shape:", expect.anything());
      expect(result.pagination).toBeNull();

      consoleSpy.mockRestore();
    });

    /**
     * BUG DOCUMENTATION: When pagination header is missing entirely,
     * JSON.parse(undefined) throws "Unexpected token u in JSON".
     * There is no try/catch, so this crashes the entire getConversations call.
     */
    it("throws when pagination header is completely missing (known bug)", async () => {
      vi.mocked(api.get).mockResolvedValue({
        data: [],
        headers: {},
      });

      await expect(AishaConversationAPI.getConversations("brand-123")).rejects.toThrow();
    });

    it("uses default page 1 and size 15 when not specified", async () => {
      vi.mocked(api.get).mockResolvedValue({
        data: [],
        headers: {
          pagination: JSON.stringify({
            currentPage: 1,
            itemsPerPage: 15,
            totalItems: 0,
            totalPages: 1,
          }),
        },
      });

      await AishaConversationAPI.getConversations("brand-123");

      expect(api.get).toHaveBeenCalledWith("/AishaConversation", {
        params: {
          BrandId: "brand-123",
          PageNumber: 1,
          PageSize: 15,
        },
      });
    });
  });

  describe("createConversation", () => {
    it("sends request with null conversationTitle", async () => {
      vi.mocked(api.post).mockResolvedValue({
        data: { mustardConversationId: 99 },
      });

      await AishaConversationAPI.createConversation("brand-123");

      expect(api.post).toHaveBeenCalledWith("/AishaConversation/start", {
        conversationTitle: null,
        brandId: "brand-123",
        brandMode: true,
      });
    });

    it("returns the created conversation response", async () => {
      vi.mocked(api.post).mockResolvedValue({
        data: { isSuccess: true, id: 99 },
      });

      const result = await AishaConversationAPI.createConversation("brand-123");

      expect(result.id).toBe(99);
    });
  });

  describe("updateConversation", () => {
    it("sends PUT request with correct body including status", async () => {
      vi.mocked(api.put).mockResolvedValue({});

      await AishaConversationAPI.updateConversation(42, "New Title", "brand-123", "archived");

      expect(api.put).toHaveBeenCalledWith("/AishaConversation", {
        mustardConversationId: 42,
        conversationTitle: "New Title",
        brandId: "brand-123",
        status: "archived",
      });
    });

    it("sends status as undefined when not provided", async () => {
      vi.mocked(api.put).mockResolvedValue({});

      await AishaConversationAPI.updateConversation(42, "Title", "brand-123");

      const sentBody = vi.mocked(api.put).mock.calls[0][1];
      expect(sentBody).toEqual({
        mustardConversationId: 42,
        conversationTitle: "Title",
        brandId: "brand-123",
        status: undefined,
      });
    });
  });

  describe("deleteConversation", () => {
    it("sends DELETE request with conversation ID in URL", async () => {
      vi.mocked(api.delete).mockResolvedValue({ data: { success: true } });

      await AishaConversationAPI.deleteConversation(42);

      expect(api.delete).toHaveBeenCalledWith("/AishaConversation/42");
    });
  });

  describe("archiveConversation", () => {
    it("sends PUT request to archive endpoint", async () => {
      vi.mocked(api.put).mockResolvedValue({ data: { success: true } });

      await AishaConversationAPI.archiveConversation(42);

      expect(api.put).toHaveBeenCalledWith("/AishaConversation/42/archive");
    });
  });

  describe("getConversation", () => {
    it("fetches single conversation by ID", async () => {
      vi.mocked(api.get).mockResolvedValue({
        data: { mustardConversationId: 42, messages: [] },
      });

      const result = await AishaConversationAPI.getConversation(42);

      expect(api.get).toHaveBeenCalledWith("/AishaConversation/42");
      expect(result.mustardConversationId).toBe(42);
    });
  });

  describe("getConversationMessages", () => {
    it("fetches messages without limit when not specified", async () => {
      vi.mocked(api.get).mockResolvedValue({ data: [] });

      await AishaConversationAPI.getConversationMessages(42);

      expect(api.get).toHaveBeenCalledWith("/AishaConversation/42/messages", { params: undefined });
    });

    it("passes limit param when specified", async () => {
      vi.mocked(api.get).mockResolvedValue({ data: [] });

      await AishaConversationAPI.getConversationMessages(42, 10);

      expect(api.get).toHaveBeenCalledWith("/AishaConversation/42/messages", { params: { limit: 10 } });
    });
  });

  describe("updateMessageCaption", () => {
    it("sends PUT request with message ID and caption", async () => {
      vi.mocked(api.put).mockResolvedValue({});

      await AishaConversationAPI.updateMessageCaption(123, "New caption text");

      expect(api.put).toHaveBeenCalledWith("/MustardMessage", {
        mustardMessageId: 123,
        caption: "New caption text",
      });
    });
  });
});
