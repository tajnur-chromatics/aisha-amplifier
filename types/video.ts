/**
 * Possible statuses for a video generation job
 */
export type VideoJobStatus = "queued" | "processing" | "completed" | "failed";

/**
 * Represents a video generation job
 */
export interface VideoJob {
  /** Unique identifier for the job */
  job_id: string;

  /** User-provided title for the video */
  title: string;

  /** Current status of the job */
  status: VideoJobStatus;

  /** When the job was created (ISO date string) */
  created_at: string;

  /** URL to the completed video, null if not completed */
  video_url: string | null;

  /** Error message in case of failure (optional) */
  error_message?: string;
}

/**
 * Settings for video generation
 */
export interface VideoSettings {
  /** Video aspect ratio */
  aspect_ratio: "16:9" | "1:1" | "9:16";

  /** Background color or image URL */
  background: string;

  /** Voice speed setting */
  voice_speed: "normal" | "fast" | "slow";
}
