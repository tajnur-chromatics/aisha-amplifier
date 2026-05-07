import { describe, expect, it } from "vitest";
import { generatePaginationPages } from "../smart-pagination.utils";

describe("generatePaginationPages", () => {
  describe("totalPages <= 7", () => {
    it("should show all pages when totalPages is 1", () => {
      expect(generatePaginationPages(1, 1)).toEqual([1]);
    });

    it("should show all pages when totalPages is 5", () => {
      expect(generatePaginationPages(3, 5)).toEqual([1, 2, 3, 4, 5]);
    });

    it("should show all pages when totalPages is 7", () => {
      expect(generatePaginationPages(4, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    });
  });

  describe("first page near start", () => {
    it("should show first 4 pages when currentPage is 1 and totalPages is 10", () => {
      expect(generatePaginationPages(1, 10)).toEqual([1, 2, 3, "ellipsis", 10]);
    });

    it("should show pages 1-4 when currentPage is 2 and totalPages is 10", () => {
      expect(generatePaginationPages(2, 10)).toEqual([1, 2, 3, "ellipsis", 10]);
    });

    it("should show pages 1-5 when currentPage is 3 and totalPages is 10", () => {
      expect(generatePaginationPages(3, 10)).toEqual([1, 2, 3, 4, "ellipsis", 10]);
    });
  });

  describe("last page near end", () => {
    it("should show last 4 pages when currentPage is 10 and totalPages is 10", () => {
      expect(generatePaginationPages(10, 10)).toEqual([1, "ellipsis", 8, 9, 10]);
    });

    it("should show pages 7-10 when currentPage is 9 and totalPages is 10", () => {
      expect(generatePaginationPages(9, 10)).toEqual([1, "ellipsis", 8, 9, 10]);
    });

    it("should show pages 6-10 when currentPage is 8 and totalPages is 10", () => {
      expect(generatePaginationPages(8, 10)).toEqual([1, "ellipsis", 7, 8, 9, 10]);
    });
  });

  describe("current page in middle with ellipsis on both sides", () => {
    it("should show ellipsis on both sides when currentPage is 5 and totalPages is 10", () => {
      expect(generatePaginationPages(5, 10)).toEqual([1, "ellipsis", 4, 5, 6, "ellipsis", 10]);
    });

    it("should show ellipsis on both sides when currentPage is 6 and totalPages is 12", () => {
      expect(generatePaginationPages(6, 12)).toEqual([1, "ellipsis", 5, 6, 7, "ellipsis", 12]);
    });

    it("should show correct middle pages when currentPage is 20 and totalPages is 50", () => {
      expect(generatePaginationPages(20, 50)).toEqual([1, "ellipsis", 19, 20, 21, "ellipsis", 50]);
    });
  });

  describe("edge case: totalPages == 8", () => {
    it("should handle 8 pages with currentPage 1", () => {
      expect(generatePaginationPages(1, 8)).toEqual([1, 2, 3, "ellipsis", 8]);
    });

    it("should handle 8 pages with currentPage 4", () => {
      expect(generatePaginationPages(4, 8)).toEqual([1, "ellipsis", 3, 4, 5, "ellipsis", 8]);
    });

    it("should handle 8 pages with currentPage 8", () => {
      expect(generatePaginationPages(8, 8)).toEqual([1, "ellipsis", 6, 7, 8]);
    });
  });

  describe("boundary conditions", () => {
    it("should handle currentPage at exact boundary (page 4) with totalPages 10", () => {
      expect(generatePaginationPages(4, 10)).toEqual([1, 2, 3, 4, 5, "ellipsis", 10]);
    });

    it("should handle currentPage at exact boundary (page 7) with totalPages 10", () => {
      expect(generatePaginationPages(7, 10)).toEqual([1, "ellipsis", 6, 7, 8, 9, 10]);
    });

    it("should always include first and last page when totalPages > 7", () => {
      const result = generatePaginationPages(5, 15);
      expect(result[0]).toBe(1);
      expect(result[result.length - 1]).toBe(15);
    });
  });

  describe("edge cases: invalid or extreme values", () => {
    it("should handle totalPages=0 by returning empty array", () => {
      expect(generatePaginationPages(1, 0)).toEqual([]);
    });

    it("should handle currentPage > totalPages gracefully", () => {
      // When currentPage exceeds totalPages, it should still show valid pages
      expect(generatePaginationPages(15, 10)).toEqual([1, "ellipsis", 8, 9, 10]);
    });

    it("should handle currentPage=0 by treating it as invalid input", () => {
      // currentPage=0 is invalid but function should handle it gracefully
      expect(generatePaginationPages(0, 5)).toEqual([1, 2, 3, 4, 5]);
    });

    it("should handle very large page numbers", () => {
      expect(generatePaginationPages(100, 200)).toEqual([1, "ellipsis", 99, 100, 101, "ellipsis", 200]);
    });
  });
});
