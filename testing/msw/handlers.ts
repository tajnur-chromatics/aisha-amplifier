import { http, HttpResponse } from "msw";
import {
  createAuthUser,
  createBrand,
  createConversationListItem,
  createAishaMessage,
  createCreateConversationResponse,
  createPaginationHeader,
} from "@/testing/factories";

const API_URL = "https://bento-api.chromatics.ai/api";

/**
 * Default MSW handlers - return happy-path responses for core APIs.
 *
 * Override in individual tests using server.use() for error scenarios.
 * These handlers cover the endpoints most commonly hit during component rendering.
 */
export const handlers = [
  // --- Auth ---
  http.get(`${API_URL}/account/currentuser`, () => {
    return HttpResponse.json(createAuthUser());
  }),

  // --- Brands ---
  http.get(`${API_URL}/Brand`, ({ request }) => {
    const url = new URL(request.url);
    const pageSize = Number(url.searchParams.get("PageSize")) || 10;
    const brands = Array.from({ length: Math.min(pageSize, 3) }, () =>
      createBrand()
    );
    return HttpResponse.json(brands, {
      headers: {
        pagination: JSON.stringify(
          createPaginationHeader({ totalItems: brands.length })
        ),
      },
    });
  }),

  http.get(`${API_URL}/Brand/:brandId`, ({ params }) => {
    const brandId = Number(params.brandId);
    return HttpResponse.json(createBrand({ brandId }));
  }),

  http.post(`${API_URL}/Brand`, () => {
    return HttpResponse.json({
      id: 1,
      data: "Brand created successfully",
      isSuccess: true,
      message: "Success",
    });
  }),

  http.put(`${API_URL}/Brand`, () => {
    return new HttpResponse(null, { status: 200 });
  }),

  http.delete(`${API_URL}/Brand/:brandId`, () => {
    return new HttpResponse(null, { status: 200 });
  }),

  http.get(`${API_URL}/Brand/:brandId/connected-pages`, () => {
    return HttpResponse.json([]);
  }),

  // --- Conversations ---
  http.get(`${API_URL}/AishaConversation`, () => {
    const conversations = Array.from({ length: 3 }, () =>
      createConversationListItem()
    );
    return HttpResponse.json(conversations, {
      headers: {
        pagination: JSON.stringify(
          createPaginationHeader({ totalItems: conversations.length })
        ),
      },
    });
  }),

  http.get(`${API_URL}/AishaConversation/:id`, ({ params }) => {
    const id = Number(params.id);
    return HttpResponse.json({
      mustardConversationId: id,
      conversationTitle: `Conversation ${id}`,
      createdAt: new Date().toISOString(),
    });
  }),

  http.get(`${API_URL}/AishaConversation/:id/messages`, () => {
    return HttpResponse.json([
      createAishaMessage({ role: "user", message: "Hello" }),
      createAishaMessage({ role: "assistant", message: "Hi! How can I help?" }),
    ]);
  }),

  http.post(`${API_URL}/AishaConversation/start`, () => {
    return HttpResponse.json(createCreateConversationResponse());
  }),

  http.put(`${API_URL}/AishaConversation`, () => {
    return new HttpResponse(null, { status: 200 });
  }),

  http.delete(`${API_URL}/AishaConversation/:id`, () => {
    return HttpResponse.json({ message: "Deleted" });
  }),
];
