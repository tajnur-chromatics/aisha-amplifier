import React from "react";
import { UploadCloud } from "lucide-react";

interface UploadPlaceholderProps {
  isDragActive: boolean;
}

export const UploadPlaceholder: React.FC<UploadPlaceholderProps> = ({
  isDragActive,
}) => (
  <div
    className="flex flex-col items-center justify-center"
    data-testid="upload-placeholder"
  >
    <UploadCloud
      className="size-12 text-muted-foreground mb-4"
      data-testid="upload-icon"
    />
    <p className="text-lg font-semibold mb-1" data-testid="upload-instruction">
      {isDragActive
        ? "Drop the video here..."
        : "Drag & drop a video here, or click to select"}
    </p>
    <p
      className="text-xs text-muted-foreground"
      data-testid="upload-constraint"
    >
      Single video file, up to 500MB.
    </p>
  </div>
);

export default UploadPlaceholder;
