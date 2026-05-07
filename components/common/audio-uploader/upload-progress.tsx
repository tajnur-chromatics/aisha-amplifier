import React from "react";

import { Progress } from "@/components/ui/progress";

interface UploadProgressProps {
  progress: number;
}

export const UploadProgress: React.FC<UploadProgressProps> = ({ progress }) => (
  <div
    className="flex flex-col items-center justify-center"
    data-testid="upload-progress-container"
  >
    <Progress
      value={progress}
      className="w-full mb-2"
      data-testid="upload-progress-bar"
    />
    <p
      className="text-sm text-muted-foreground"
      data-testid="upload-progress-text"
    >
      Uploading...
    </p>
  </div>
);

export default UploadProgress;
