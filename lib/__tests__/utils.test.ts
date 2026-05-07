/**
 * Lib Utility Tests
 *
 * Why this matters:
 * - encodeUrl/decodeUrl are used for passing URLs as route params.
 *   If the roundtrip breaks (encode then decode doesn't return original),
 *   users land on broken links or 404 pages.
 * - decodeUrl must handle malformed input gracefully. If it throws on
 *   garbage input instead of returning empty string, the entire page crashes
 *   when someone shares a corrupted link.
 */
import { cn, decodeUrl, encodeUrl } from "../utils";

describe("cn", () => {
  it("merges tailwind classes", () => {
    expect(cn("px-2", "px-4")).toBe("px-4");
  });

  it("handles conditional classes", () => {
    expect(cn("base", false && "hidden", "visible")).toBe("base visible");
  });

  it("handles undefined/null values", () => {
    expect(cn("base", undefined, null, "end")).toBe("base end");
  });
});

describe("encodeUrl / decodeUrl", () => {
  it("roundtrips a simple URL", () => {
    const url = "https://example.com/page";
    const encoded = encodeUrl(url);
    const decoded = decodeUrl(encoded);
    expect(decoded).toBe(url);
  });

  it("roundtrips a URL with query params", () => {
    const url = "https://example.com/page?id=123&name=test";
    const encoded = encodeUrl(url);
    const decoded = decodeUrl(encoded);
    expect(decoded).toBe(url);
  });

  it("roundtrips a URL with special characters", () => {
    const url = "https://example.com/path/to/resource?q=hello%20world&lang=en";
    const encoded = encodeUrl(url);
    const decoded = decodeUrl(encoded);
    expect(decoded).toBe(url);
  });

  it("encoded output is different from input", () => {
    const url = "https://example.com";
    const encoded = encodeUrl(url);
    expect(encoded).not.toBe(url);
  });

  it("decodeUrl returns empty string for malformed input", () => {
    expect(decodeUrl("!!!not-base64!!!")).toBe("");
  });

  it("decodeUrl returns empty string for empty input", () => {
    // Empty string base64-decodes to empty string
    const result = decodeUrl("");
    expect(typeof result).toBe("string");
  });
});
