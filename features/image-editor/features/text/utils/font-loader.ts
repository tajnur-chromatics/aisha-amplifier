/**
 * Font Loader Utility
 * Dynamically loads Google Fonts using the Google Fonts API
 */

// Cache loaded fonts to avoid re-loading
const loadedFonts = new Set<string>();

/**
 * Load a Google Font dynamically
 * @param fontFamily - The name of the Google Font to load
 */
export async function loadGoogleFont(fontFamily: string): Promise<void> {
  // Skip if already loaded
  if (loadedFonts.has(fontFamily)) {
    return;
  }

  try {
    // Convert font name to URL-safe format (replace spaces with +)
    const fontUrl = fontFamily.replace(/ /g, "+");

    // Create link element to load the font
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = `https://fonts.googleapis.com/css2?family=${fontUrl}:wght@100;200;300;400;500;600;700;800;900&display=swap`;

    // Wait for font to load
    await new Promise<void>((resolve, reject) => {
      link.onload = () => {
        loadedFonts.add(fontFamily);
        resolve();
      };
      link.onerror = () => {
        reject(new Error(`Failed to load font: ${fontFamily}`));
      };

      // Add to document
      document.head.appendChild(link);
    });

    // Additionally use FontFace API for better control
    if ("fonts" in document) {
      await document.fonts.ready;
    }
  } catch (error) {
    console.error(`Error loading font ${fontFamily}:`, error);
    throw error;
  }
}

/**
 * Preload multiple fonts
 * @param fontFamilies - Array of font family names
 */
export async function preloadFonts(fontFamilies: string[]): Promise<void> {
  const promises = fontFamilies.map((font) => loadGoogleFont(font));
  await Promise.allSettled(promises);
}

/**
 * Check if a font is loaded
 * @param fontFamily - The font family name
 */
export function isFontLoaded(fontFamily: string): boolean {
  return loadedFonts.has(fontFamily);
}

/**
 * Get list of all loaded fonts
 */
export function getLoadedFonts(): string[] {
  return Array.from(loadedFonts);
}
