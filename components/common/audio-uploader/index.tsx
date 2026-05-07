// Main components
export type { AudioUploaderProps } from "./audio-uploader";
export { default as AudioUploader } from "./audio-uploader";

// Form integration
export { default as FormAudioUploader } from "./form-audio-uploader";

// Sub-components (for testing or custom usage)
export { default as UploadPlaceholder } from "./upload-placeholder";
export { default as UploadProgress } from "./upload-progress";
export { default as AudioPreview } from "./audio-preview";

// Utilities
export { createFilePreview, simulateUpload } from "./utils";
