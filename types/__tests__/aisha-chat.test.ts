/**
 * contentTypeToString Tests
 *
 * Why this matters:
 * - This maps backend enum values to display strings.
 *   If the mapping is wrong, the UI shows "Post" when it should show "Reel"
 *   or shows nothing at all. Users lose trust in the content type labels.
 */
import { contentTypeToString } from "../aisha-chat";

describe("contentTypeToString", () => {
  it("maps 0 to Post (AishaContentType.Text)", () => {
    expect(contentTypeToString(0)).toBe("Post");
  });

  it("maps 1 to Image (AishaContentType.Image)", () => {
    expect(contentTypeToString(1)).toBe("Image");
  });

  it("maps 2 to Reel (AishaContentType.Video)", () => {
    expect(contentTypeToString(2)).toBe("Reel");
  });

  it("returns undefined for unknown content types", () => {
    expect(contentTypeToString(3)).toBeUndefined();
    expect(contentTypeToString(99)).toBeUndefined();
    expect(contentTypeToString(-1)).toBeUndefined();
  });

  it("returns undefined when contentType is undefined", () => {
    expect(contentTypeToString(undefined)).toBeUndefined();
  });
});
