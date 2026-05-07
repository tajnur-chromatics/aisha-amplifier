/**
 * Generates an array of page numbers and ellipsis markers for pagination display.
 *
 * @param currentPage - The currently active page (1-based)
 * @param totalPages - The total number of pages
 * @returns Array of page numbers and "ellipsis" markers
 *
 * @example
 * // Returns [1, 2, 3, 4, 5]
 * generatePaginationPages(3, 5)
 *
 * @example
 * // Returns [1, "...", 4, 5, 6, "...", 10]
 * generatePaginationPages(5, 10)
 */
export function generatePaginationPages(currentPage: number, totalPages: number): (number | "ellipsis")[] {
  const pages: (number | "ellipsis")[] = [];

  // Show all pages if 7 or fewer
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) {
      pages.push(i);
    }
    return pages;
  }

  // Always show first page
  pages.push(1);

  // Add ellipsis if current page is far from start
  if (currentPage > 4) {
    pages.push("ellipsis");
  }

  // Show pages around current page (current - 1, current, current + 1)
  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);

  for (let i = start; i <= end; i++) {
    pages.push(i);
  }

  // Add ellipsis if current page is far from end
  if (currentPage < totalPages - 3) {
    pages.push("ellipsis");
  }

  // Always show last page
  pages.push(totalPages);

  return pages;
}
