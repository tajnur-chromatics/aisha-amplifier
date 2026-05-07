import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Encodes a URL to base64 for safe use in route params
 * @param url - The URL to encode
 * @returns The base64-encoded URL string
 */
export function encodeUrl(url: string): string {
  if (typeof window === "undefined") {
    // Server-side: use Buffer
    return Buffer.from(encodeURIComponent(url)).toString("base64");
  }
  // Client-side: use btoa
  return btoa(encodeURIComponent(url));
}

/**
 * Decodes a base64-encoded URL back to its original form
 * @param encodedUrl - The base64-encoded URL string
 * @returns The decoded URL
 */
export function decodeUrl(encodedUrl: string): string {
  try {
    if (typeof window === "undefined") {
      // Server-side: use Buffer
      return Buffer.from(encodedUrl, "base64").toString("utf-8");
    }
    // Client-side: use atob
    return decodeURIComponent(atob(encodedUrl));
  } catch (error) {
    console.error("Failed to decode URL:", error);
    return "";
  }
}

/**
 * Adds space before each capital letter that is followed by a lowercase letter
 * Also handles consecutive capitals followed by lowercase (e.g., XMLParser → XML Parser)
 * @example "NewProfileDetected" → "New Profile Detected"
 * @example "XMLParser" → "XML Parser"
 */
export function splitCamelCase(str: string): string {
  return str
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2")
    .trim();
}

// Load Facebook SDK if not already loaded
export const loadFacebookSDK = (containerRef: React.RefObject<HTMLDivElement | null>) => {
  if (window.FB) {
    window.FB.XFBML.parse(containerRef.current || undefined);
    return;
  }

  // Check if script is already being loaded
  if (document.getElementById("facebook-jssdk")) {
    // SDK script exists but FB not ready yet, wait for it
    const checkFB = setInterval(() => {
      if (window.FB) {
        clearInterval(checkFB);
        window.FB.XFBML.parse(containerRef.current || undefined);
      }
    }, 100);
    return;
  }

  window.fbAsyncInit = () => {
    window.FB?.XFBML.parse(containerRef.current || undefined);
  };

  const script = document.createElement("script");
  script.id = "facebook-jssdk";
  script.src = "https://connect.facebook.net/en_US/sdk.js#xfbml=1&version=v24.0";
  script.async = true;
  script.defer = true;
  document.body.appendChild(script);
};
