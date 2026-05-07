/**
 * Pagination Utility Tests
 *
 * Why this matters:
 * - parsePaginationHeader parses JSON from response headers. Malformed headers
 *   (from backend changes or proxy stripping) should return null, not crash.
 * - buildPaginatedResponse provides fallback pagination when headers are missing.
 *   Without it, the UI shows "Page undefined of NaN" or crashes on .totalPages.
 */
import { buildPaginatedResponse, parsePaginationHeader } from "../pagination-utils";

describe("parsePaginationHeader", () => {
  it("parses valid JSON pagination header", () => {
    const header = JSON.stringify({
      currentPage: 1,
      itemsPerPage: 10,
      totalItems: 50,
      totalPages: 5,
    });
    const result = parsePaginationHeader(header);
    expect(result?.currentPage).toBe(1);
    expect(result?.totalPages).toBe(5);
  });

  it("returns null for null header", () => {
    expect(parsePaginationHeader(null)).toBeNull();
  });

  it("returns null for invalid JSON", () => {
    expect(parsePaginationHeader("{broken")).toBeNull();
  });

  it("returns null for empty string", () => {
    expect(parsePaginationHeader("")).toBeNull();
  });
});

describe("buildPaginatedResponse", () => {
  it("uses parsed pagination when header is valid", () => {
    const header = JSON.stringify({
      currentPage: 2,
      itemsPerPage: 10,
      totalItems: 50,
      totalPages: 5,
    });
    const result = buildPaginatedResponse(["a", "b"], header, 2, 10);
    expect(result.pagination.currentPage).toBe(2);
    expect(result.pagination.totalPages).toBe(5);
    expect(result.data).toEqual(["a", "b"]);
  });

  it("falls back to default pagination when header is null", () => {
    const result = buildPaginatedResponse(["a", "b", "c"], null, 1, 10);
    expect(result.pagination.currentPage).toBe(1);
    expect(result.pagination.itemsPerPage).toBe(10);
    expect(result.pagination.totalItems).toBe(3);
    expect(result.pagination.totalPages).toBe(1);
  });

  it("returns empty array when data is falsy", () => {
    const result = buildPaginatedResponse(null as unknown as string[], null, 1, 10);
    expect(result.data).toEqual([]);
  });
});
