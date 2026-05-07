/**
 * Cumulative duration cap (seconds) for all video references in a single
 * generation job. Comes from the upstream Seedance model — exceed it and
 * generation fails or truncates. Source-of-truth for both single-video
 * (Product Swap) and multi-video (Advanced Generation) flows.
 *
 * The 0.2s past the user-facing 15s ceiling is a tolerance buffer for
 * metadata-rounding on near-15s clips. Keep enforcement at the higher
 * value but show 15s in copy via MAX_VIDEO_DISPLAY_SECONDS.
 */
export const MAX_VIDEO_TOTAL_DURATION_SECONDS = 15.2;
export const MAX_VIDEO_DISPLAY_SECONDS = 15;

export const NO_FACES_HINT =
  "Please select a video that has no human faces. Generation distorts or fails when a face is visible.";

/**
 * Read the natural duration of a video from its URL by loading metadata
 * into a hidden HTMLVideoElement. Resolves to seconds, rejects on error.
 */
export function getVideoDuration(url: string): Promise<number> {
  return new Promise((resolve, reject) => {
    const video = document.createElement("video");
    video.preload = "metadata";
    video.muted = true;
    video.playsInline = true;
    video.crossOrigin = "anonymous";

    const cleanup = () => {
      video.removeEventListener("loadedmetadata", onLoaded);
      video.removeEventListener("error", onError);
      video.src = "";
      video.load();
    };

    const onLoaded = () => {
      const d = video.duration;
      cleanup();
      if (!Number.isFinite(d) || d <= 0) {
        reject(new Error("Could not read video duration"));
        return;
      }
      resolve(d);
    };

    const onError = () => {
      cleanup();
      reject(new Error("Failed to load video metadata"));
    };

    video.addEventListener("loadedmetadata", onLoaded);
    video.addEventListener("error", onError);
    video.src = url;
  });
}

export function formatSeconds(seconds: number): string {
  if (!Number.isFinite(seconds)) return "--";
  return `${seconds.toFixed(1)}s`;
}
