import type { MediaType as MediaTypeUnion } from "@/components/common/media-uploader/utils";
import { MediaType } from "../types";

/**
 * Bridge media-uploader's string-union MediaType to product-studio's numeric enum.
 */
export function unionToMediaType(media: MediaTypeUnion): MediaType {
  if (media === "audio") return MediaType.Audio;
  if (media === "video") return MediaType.Video;
  return MediaType.Image;
}

/**
 * Cloudinary buckets images separately from video/audio. Returns the resource
 * type to use for an upload of the given media.
 */
export function cloudinaryResourceFor(mediaType: MediaType): "image" | "video" {
  return mediaType === MediaType.Image ? "image" : "video";
}

/**
 * Build an in-memory preview URL for a file. Returns an empty string for
 * non-image media because we don't preview audio/video as object URLs here.
 */
export function previewFor(file: File, mediaType: MediaType): string {
  if (mediaType === MediaType.Image) return URL.createObjectURL(file);
  return "";
}

/**
 * Compact byte formatter (KB / MB only). Use for upload-row sizes where bytes
 * granularity isn't useful.
 */
export function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
