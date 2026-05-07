import { SOCIAL_DOMAINS } from "@/constants/social-platforms";

export function appendProtocolIfMissing(urlString: string) {
  if (!urlString || !urlString.trim()) return "";

  let url = urlString.trim();
  if (!/^https?:\/\//i.test(url)) {
    url = "https://" + url;
  }
  return url;
}

export function isValidURL(urlString: string) {
  urlString = appendProtocolIfMissing(urlString);

  if (!urlString || !urlString.trim()) return false;

  const urlPattern = /^(https?:\/\/)?([\w\d-]+\.)+[\w-]{2,}(\/.*)?$/i;
  return urlPattern.test(urlString);
}

/**
 * Extracts the domain from a URL string
 * Example: "https://www.facebook.com/page" -> "facebook.com"
 */
export function extractDomain(urlString: string): string | null {
  if (!urlString || !urlString.trim()) return null;

  const url = appendProtocolIfMissing(urlString.trim());

  try {
    const urlObj = new URL(url);
    // Remove 'www.' prefix if present
    return urlObj.hostname.replace(/^www\./, "");
  } catch {
    // If URL parsing fails, try regex extraction
    const match = url.match(/^(?:https?:\/\/)?(?:www\.)?([^\/]+)/i);
    return match ? match[1] : null;
  }
}

/**
 * Checks if a URL contains a social media domain
 * Returns the matched social domain if found, null otherwise
 */
export function getSocialDomainIfPresent(urlString: string): string | null {
  const domain = extractDomain(urlString);
  if (!domain) return null;

  // Check if the domain or any of its subdomains matches a social domain
  for (const socialDomain of SOCIAL_DOMAINS) {
    // Exact match or subdomain match (e.g., "www.facebook.com" contains "facebook.com")
    if (domain === socialDomain || domain.endsWith(`.${socialDomain}`)) {
      return socialDomain;
    }
  }

  return null;
}

/**
 * Checks if a URL contains a social media domain
 */
export function containsSocialDomain(urlString: string): boolean {
  return getSocialDomainIfPresent(urlString) !== null;
}
