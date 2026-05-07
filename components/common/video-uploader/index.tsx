// Main components
export { default as VideoUploader } from "./video-uploader";
export type { VideoUploaderProps } from "./video-uploader";

// Form integration
export { default as FormVideoUploader } from "./form-video-uploader";

// Sub-components (for testing or custom usage)
export { default as UploadPlaceholder } from "./upload-placeholder";
export { default as UploadProgress } from "./upload-progress";
export { default as VideoPreview } from "./video-preview";

// Utilities
export { simulateUpload, createFilePreview } from "./utils";
