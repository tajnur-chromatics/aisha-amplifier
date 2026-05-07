/**
 * Extract brand ID from URL path like /brands/123 or /brands/123/settings
 */
export function extractBrandIdFromPath(pathname: string): number | null {
  const match = pathname.match(/^\/brands\/(\d+)/);
  return match ? parseInt(match[1], 10) : null;
}
