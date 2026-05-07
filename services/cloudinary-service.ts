/**
 * Cloudinary service for media upload
 *
 * This service uses the .NET backend API:
 * - POST /api/cloudinary/generate-signed-upload - Get Cloudinary signature for direct upload
 * - POST /api/cloudinary/by-mediaurl - Fetch external media and upload to Cloudinary
 * - DELETE /api/cloudinary/by-mediaurl - Delete an uploaded Cloudinary asset by URL
 * - DELETE /api/cloudinary/by-mediaurl-list - Bulk delete uploaded Cloudinary assets by URL
 */

import { api } from "@/services/api";

export type CloudinaryResourceType = "auto" | "image" | "video" | "raw";

/**
 * Request body for the signed-upload endpoint.
 */
interface GenerateSignedUploadRequest {
  brandId?: number | null;
  fileNameOrExtension?: string;
  resourceType?: CloudinaryResourceType;
}

/**
 * Cloudinary signed-upload payload returned by the .NET backend.
 * The `url` field is the fully-qualified Cloudinary upload endpoint (already includes cloud name + resource type).
 */
interface SignedUploadPayload {
  url: string;
  apiKey: string;
  cloudName: string;
  timestamp: number;
  signature: string;
  publicId: string;
  resourceType: string;
}

/**
 * Raw response from a direct Cloudinary upload call.
 */
interface CloudinaryUploadResponse {
  secure_url?: string;
  public_id?: string;
  resource_type?: string;
  error?: { message?: string };
}

export const cloudinaryService = {
  /**
   * Request a signed-upload payload from the .NET backend.
   */
  async getUploadSignature(request: GenerateSignedUploadRequest = {}): Promise<SignedUploadPayload> {
    const response = await api.post<SignedUploadPayload>("/cloudinary/generate-signed-upload", {
      brandId: request.brandId ?? null,
      fileNameOrExtension: request.fileNameOrExtension,
      resourceType: request.resourceType ?? "auto",
    });
    return response.data;
  },

  /**
   * Upload a file directly to Cloudinary using a signed payload from the backend.
   * Returns the Cloudinary `secure_url`.
   */
  async uploadToCloudinary(
    file: File,
    resourceType: CloudinaryResourceType = "auto",
    brandId?: number | null,
  ): Promise<string> {
    const payload = await cloudinaryService.getUploadSignature({
      brandId: brandId ?? null,
      fileNameOrExtension: file.name,
      resourceType,
    });

    const formData = new FormData();
    formData.append("file", file);
    formData.append("api_key", payload.apiKey);
    formData.append("timestamp", String(payload.timestamp));
    formData.append("signature", payload.signature);
    formData.append("public_id", payload.publicId);
    formData.append("resource_type", payload.resourceType);

    // payload.url is the full Cloudinary upload endpoint built by the backend
    const response = await fetch(payload.url, {
      method: "POST",
      body: formData,
    });

    const data = (await response.json()) as CloudinaryUploadResponse;
    if (!response.ok || !data.secure_url) {
      throw new Error(data.error?.message ?? `Failed to upload to Cloudinary`);
    }

    return data.secure_url;
  },

  /**
   * Fetch external media URL and upload to Cloudinary via .NET backend.
   * Backend returns a plain-text Cloudinary URL string.
   */
  async fetchMediaUrl(externalUrl: string): Promise<string> {
    const response = await api.post<string>(
      "/cloudinary/by-mediaurl",
      { mediaUrl: externalUrl },
      { responseType: "text" },
    );
    return response.data;
  },

  /**
   * Delete an uploaded Cloudinary asset by its media URL.
   */
  async deleteByMediaUrl(mediaUrl: string): Promise<void> {
    await api.delete("/cloudinary/by-mediaurl", {
      data: { mediaUrl },
    });
  },

  /**
   * Bulk delete uploaded Cloudinary assets by their media URLs.
   */
  async deleteByMediaUrlList(mediaUrls: string[]): Promise<void> {
    if (!mediaUrls.length) return;
    await api.delete("/cloudinary/by-mediaurl-list", {
      data: { mediaUrls },
    });
  },
};

/**
 * Fire-and-forget bulk delete of Cloudinary assets with up to 3 retries
 * (exponential backoff: 500ms, 1s, 2s). Final failure is reported to PostHog,
 * never thrown — caller flow is not blocked.
 */
export function cleanupCloudinaryUrls(mediaUrls: string[]): void {
  const urls = mediaUrls.filter((u) => typeof u === "string" && u.length > 0);
  if (!urls.length) return;

  const maxAttempts = 3;
  const attempt = (n: number): void => {
    cloudinaryService.deleteByMediaUrlList(urls).catch((err: unknown) => {
      if (n < maxAttempts) {
        const delay = 500 * 2 ** (n - 1);
        setTimeout(() => attempt(n + 1), delay);
        return;
      }
      // Final failure - log to PostHog, do not throw
      import("posthog-js")
        .then(({ default: posthog }) => {
          posthog.capture("cloudinary_cleanup_failed", {
            mediaUrls: urls,
            attempts: maxAttempts,
            error: err instanceof Error ? err.message : String(err),
          });
        })
        .catch(() => {
          /* swallow */
        });
    });
  };
  attempt(1);
}

/**
 * Convenience function for uploading images
 */
export async function uploadImageToCloudinary(file: File): Promise<string> {
  return cloudinaryService.uploadToCloudinary(file, "image");
}

/**
 * Convenience function for uploading videos
 */
export async function uploadVideoToCloudinary(file: File): Promise<string> {
  return cloudinaryService.uploadToCloudinary(file, "video");
}
