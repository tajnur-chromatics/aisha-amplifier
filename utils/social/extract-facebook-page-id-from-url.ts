/**
 * Extracts a Facebook page ID from a Facebook URL
 * @param url - The Facebook URL which might contain the page ID
 * @returns The extracted page ID, or null if it cannot be determined
 */
export const extractFacebookPageIdFromUrl = (url: string): string | null => {
  if (!url) return null;
  
  try {
    const urlObj = new URL(url);
    
    // Handle profile.php?id=12345
    if (urlObj.pathname.includes('profile.php')) {
      return urlObj.searchParams.get('id');
    }
    
    // Handle /Some-Page-12345 or /12345
    const pathParts = urlObj.pathname.split('/').filter(Boolean);
    const lastPart = pathParts[pathParts.length - 1];
    
    if (lastPart) {
      const match = lastPart.match(/-(\d+)$/) || lastPart.match(/^(\d+)$/);
      if (match && match[1]) {
        return match[1];
      }
      return lastPart; // Might be a vanity username
    }
    
    return null;
  } catch {
    return null;
  }
};
