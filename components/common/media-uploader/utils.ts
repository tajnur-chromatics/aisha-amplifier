/**
 * Utility functions and constants for media upload
 */

import { ACCEPTED_AUDIO_TYPES, ACCEPTED_TYPES, ACCEPTED_VIDEO_TYPES, MAX_FILE_SIZE } from "./constants";

// Re-export constants
export {
  ACCEPTED_AUDIO_TYPES,
  ACCEPTED_IMAGE_TYPES,
  ACCEPTED_TYPES,
  ACCEPTED_VIDEO_TYPES,
  MAX_FILE_SIZE,
} from "./constants";

/**
 * Media type enum
 */
export type MediaType = "image" | "video" | "audio";

/**
 * Upload file state for tracking upload progress
 */
export interface UploadFile {
  id: string;
  file?: File;
  url?: string; // For URL paste
  preview: string;
  status: "pending" | "uploading" | "done" | "error";
  uploadedUrl?: string;
  error?: string;
  mediaType: MediaType;
}

/**
 * Validate a file for upload
 *
 * @param file - File to validate
 * @param maxSize - Optional max size in bytes (defaults to MAX_FILE_SIZE)
 */
export function validateFile(file: File, maxSize: number = MAX_FILE_SIZE): { valid: boolean; error?: string } {
  // Check file type
  if (!ACCEPTED_TYPES.includes(file.type)) {
    return {
      valid: false,
      error: `Invalid file type. Accepted: ${ACCEPTED_TYPES.join(", ")}`,
    };
  }

  // Check file size
  if (file.size > maxSize) {
    const maxSizeMB = maxSize / 1024 / 1024;
    return {
      valid: false,
      error: `File too large. Maximum size is ${maxSizeMB}MB.`,
    };
  }

  return { valid: true };
}

/**
 * Get media type from a file
 */
export function getMediaTypeFromFile(file: File): MediaType {
  if (ACCEPTED_AUDIO_TYPES.includes(file.type) || file.type.startsWith("audio/")) return "audio";
  if (ACCEPTED_VIDEO_TYPES.includes(file.type) || file.type.startsWith("video/")) return "video";
  return "image";
}

/**
 * Get media type from a URL by extension
 */
export function getMediaTypeFromUrl(url: string): MediaType {
  const cleaned = url.split("?")[0].split("#")[0];
  const extension = cleaned.split(".").pop()?.toLowerCase() || "";
  const audioExtensions = ["mp3", "wav", "m4a", "aac", "ogg", "flac"];
  const videoExtensions = ["mp4", "mov", "webm", "avi", "mkv"];
  if (audioExtensions.includes(extension)) return "audio";
  if (videoExtensions.includes(extension)) return "video";
  return "image";
}

/**
 * Create a preview URL for a file
 */
export function createPreviewUrl(file: File): string {
  return URL.createObjectURL(file);
}

/**
 * Validate that a URL is a valid media URL
 */
export function isValidMediaUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * Format file size for display
 */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

/**
 * Strip the trailing file extension from a filename.
 */
export function stripExtension(name: string): string {
  return name.replace(/\.[^.]+$/, "").trim();
}

/**
 * Read a video's duration in seconds from a URL or blob URL. Resolves with the
 * duration; rejects when metadata can't be loaded. Caller is responsible for
 * revoking blob URLs after the promise settles.
 */
export function probeVideoDuration(src: string): Promise<number> {
  return new Promise((resolve, reject) => {
    const video = document.createElement("video");
    video.preload = "metadata";
    video.muted = true;
    video.crossOrigin = "anonymous";

    const cleanup = () => {
      video.removeEventListener("loadedmetadata", onLoaded);
      video.removeEventListener("error", onError);
      video.src = "";
    };
    const onLoaded = () => {
      const duration = video.duration;
      cleanup();
      if (!Number.isFinite(duration)) {
        reject(new Error("Could not read video duration"));
        return;
      }
      resolve(duration);
    };
    const onError = () => {
      cleanup();
      reject(new Error("Could not read video metadata"));
    };

    video.addEventListener("loadedmetadata", onLoaded);
    video.addEventListener("error", onError);
    video.src = src;
  });
}
