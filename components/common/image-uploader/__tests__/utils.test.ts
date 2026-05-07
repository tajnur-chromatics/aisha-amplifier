/**
 * Cloudinary Image Upload Utility Tests
 *
 * Why this matters:
 * - uploadImageToCloudinary is the ONLY path for user image uploads
 *   (brand logos, banners, content images). If the signature fetch
 *   fails silently, images upload to Cloudinary without auth and get
 *   rejected. Users see "upload failed" with no useful error message.
 * - validateImageFile checks MIME type AND file headers. If header
 *   validation breaks, users can upload disguised files (e.g., a .exe
 *   renamed to .png) that pass the MIME check but fail on Cloudinary.
 * - The 100MB size limit is enforced AFTER header validation. If validation
 *   order changes, we read the entire file into memory before rejecting
 *   oversized files - a potential DoS on the client.
 * - 401 from the signature endpoint means the user's token expired.
 *   The error message should tell them to re-login, not show a generic
 *   "upload failed" which makes them retry endlessly.
 */
import { beforeEach, describe, expect, it, vi } from "vitest";

// Mock ManageAuthToken
vi.mock("@/utils/auth/manage-auth-token", () => ({
  ManageAuthToken: {
    getRawToken: vi.fn(),
  },
}));

import { ManageAuthToken } from "@/utils/auth/manage-auth-token";
import { uploadImageToCloudinary, validateImageFile } from "../utils";

// Helper to create a mock File with specific properties
function createMockFile(name: string, size: number, type: string, headerBytes?: number[]): File {
  // Create content with specific header bytes if provided
  const content = headerBytes ? new Uint8Array(Math.max(size, headerBytes.length)) : new Uint8Array(size);

  if (headerBytes) {
    content.set(headerBytes);
  }

  return new File([content], name, { type });
}

// PNG header bytes: 89 50 4E 47
const PNG_HEADER = [0x89, 0x50, 0x4e, 0x47];
// JPEG header bytes: FF D8 FF E0
const JPEG_HEADER = [0xff, 0xd8, 0xff, 0xe0];

describe("uploadImageToCloudinary", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Reset global fetch mock
    global.fetch = vi.fn();
  });

  it("throws when no auth token exists", async () => {
    vi.mocked(ManageAuthToken.getRawToken).mockReturnValue(null);

    const file = createMockFile("test.png", 1024, "image/png");

    await expect(uploadImageToCloudinary(file)).rejects.toThrow("Authentication required to upload images");

    // Should not attempt any fetch calls
    expect(global.fetch).not.toHaveBeenCalled();
  });

  it("throws specific message on 401 from signature endpoint", async () => {
    vi.mocked(ManageAuthToken.getRawToken).mockReturnValue("valid-token");

    vi.mocked(global.fetch).mockResolvedValueOnce({
      ok: false,
      status: 401,
    } as Response);

    const file = createMockFile("test.png", 1024, "image/png");

    await expect(uploadImageToCloudinary(file)).rejects.toThrow("Authentication expired. Please log in again");
  });

  it("throws generic message on non-401 signature failure", async () => {
    vi.mocked(ManageAuthToken.getRawToken).mockReturnValue("valid-token");

    vi.mocked(global.fetch).mockResolvedValueOnce({
      ok: false,
      status: 500,
    } as Response);

    const file = createMockFile("test.png", 1024, "image/png");

    await expect(uploadImageToCloudinary(file)).rejects.toThrow("Failed to get upload signature");
  });

  it("sends auth header to signature endpoint", async () => {
    vi.mocked(ManageAuthToken.getRawToken).mockReturnValue("my-jwt-token");

    // Signature endpoint responds successfully
    vi.mocked(global.fetch)
      .mockResolvedValueOnce({
        ok: true,
        json: () =>
          Promise.resolve({
            timestamp: "123",
            signature: "sig",
            apiKey: "key",
            cloudName: "cloud",
          }),
      } as Response)
      // Cloudinary upload succeeds
      .mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ secure_url: "https://cloudinary.com/image.png" }),
      } as Response);

    const file = createMockFile("test.png", 1024, "image/png");
    await uploadImageToCloudinary(file);

    // Verify signature request includes Bearer token
    expect(global.fetch).toHaveBeenCalledWith("/api/sign-upload", {
      headers: {
        Authorization: "Bearer my-jwt-token",
      },
    });
  });

  it("returns secure_url from successful Cloudinary upload", async () => {
    vi.mocked(ManageAuthToken.getRawToken).mockReturnValue("token");

    vi.mocked(global.fetch)
      .mockResolvedValueOnce({
        ok: true,
        json: () =>
          Promise.resolve({
            timestamp: "123",
            signature: "sig",
            apiKey: "key",
            cloudName: "mycloud",
          }),
      } as Response)
      .mockResolvedValueOnce({
        ok: true,
        json: () =>
          Promise.resolve({
            secure_url: "https://res.cloudinary.com/mycloud/image/upload/v1/bento/abc.png",
          }),
      } as Response);

    const file = createMockFile("photo.png", 1024, "image/png");
    const result = await uploadImageToCloudinary(file);

    expect(result).toBe("https://res.cloudinary.com/mycloud/image/upload/v1/bento/abc.png");
  });

  it("throws when Cloudinary upload returns non-ok response", async () => {
    vi.mocked(ManageAuthToken.getRawToken).mockReturnValue("token");

    vi.mocked(global.fetch)
      .mockResolvedValueOnce({
        ok: true,
        json: () =>
          Promise.resolve({
            timestamp: "123",
            signature: "sig",
            apiKey: "key",
            cloudName: "cloud",
          }),
      } as Response)
      .mockResolvedValueOnce({
        ok: false,
        status: 400,
      } as Response);

    const file = createMockFile("bad.png", 1024, "image/png");

    await expect(uploadImageToCloudinary(file)).rejects.toThrow("Failed to upload image to Cloudinary");
  });

  it("builds correct Cloudinary upload URL with cloudName", async () => {
    vi.mocked(ManageAuthToken.getRawToken).mockReturnValue("token");

    vi.mocked(global.fetch)
      .mockResolvedValueOnce({
        ok: true,
        json: () =>
          Promise.resolve({
            timestamp: "123",
            signature: "sig",
            apiKey: "key",
            cloudName: "bento-studio",
          }),
      } as Response)
      .mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ secure_url: "https://example.com/img.png" }),
      } as Response);

    const file = createMockFile("test.png", 1024, "image/png");
    await uploadImageToCloudinary(file);

    // Second fetch call should use the cloudName in the URL
    const secondCall = vi.mocked(global.fetch).mock.calls[1];
    expect(secondCall[0]).toBe("https://api.cloudinary.com/v1_1/bento-studio/image/upload");
  });
});

describe("validateImageFile", () => {
  it("rejects non-image MIME types", async () => {
    const file = createMockFile("malware.exe", 1024, "application/x-msdownload");

    await expect(validateImageFile(file)).rejects.toThrow(
      "Invalid file type. Please upload a JPEG, PNG, or WebP image.",
    );
  });

  it("rejects text files disguised with wrong extension", async () => {
    const file = createMockFile("script.png", 1024, "text/plain");

    await expect(validateImageFile(file)).rejects.toThrow("Invalid file type");
  });

  it("accepts valid JPEG with correct header", async () => {
    const file = createMockFile("photo.jpg", 1024, "image/jpeg", JPEG_HEADER);

    const result = await validateImageFile(file);
    expect(result).toBe(true);
  });

  it("accepts valid PNG with correct header", async () => {
    const file = createMockFile("logo.png", 1024, "image/png", PNG_HEADER);

    const result = await validateImageFile(file);
    expect(result).toBe(true);
  });

  it("rejects file with valid MIME but corrupted/fake header", async () => {
    // File claims to be PNG but has garbage bytes as header
    const file = createMockFile("fake.png", 1024, "image/png", [0x00, 0x00, 0x00, 0x00]);

    await expect(validateImageFile(file)).rejects.toThrow("Invalid file content");
  });

  it("rejects files larger than 100MB even with valid type and header", async () => {
    const overLimit = 101 * 1024 * 1024;
    const file = createMockFile("huge.png", overLimit, "image/png", PNG_HEADER);

    await expect(validateImageFile(file)).rejects.toThrow("File size exceeds 100MB");
  });

  it("accepts files exactly at 100MB boundary", async () => {
    const oneHundredMB = 100 * 1024 * 1024;
    const file = createMockFile("limit.png", oneHundredMB, "image/png", PNG_HEADER);

    const result = await validateImageFile(file);
    expect(result).toBe(true);
  });

  it("validates MIME type BEFORE reading file header (performance)", async () => {
    // If MIME check fails, we should NOT read the file header (no FileReader call)
    const file = createMockFile("video.mp4", 100 * 1024 * 1024, "video/mp4");

    await expect(validateImageFile(file)).rejects.toThrow("Invalid file type");

    // The error should happen at the MIME check, not the header check.
    // If we got "Invalid file content" it means we read the header first (wrong order).
  });

  it("accepts image/jpg as valid (aliased to jpeg)", async () => {
    const file = createMockFile("photo.jpg", 1024, "image/jpg", JPEG_HEADER);

    const result = await validateImageFile(file);
    expect(result).toBe(true);
  });
});
