import React from "react";
import { XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface VideoPreviewProps {
  file: File;
  previewUrl: string;
  onRemove: (e: React.MouseEvent<HTMLButtonElement>) => void;
}

export const VideoPreview: React.FC<VideoPreviewProps> = ({
  file,
  previewUrl,
  onRemove,
}) => (
  <div className="relative group" data-testid="video-preview-container">
    <video
      src={previewUrl}
      controls
      className="max-w-full max-h-64 rounded-md mx-auto"
      data-testid="video-preview"
    />
    <Button
      variant="destructive"
      size="icon"
      className="absolute top-2 right-2 opacity-70 group-hover:opacity-100 transition-opacity"
      onClick={onRemove}
      data-testid="remove-video-button"
      aria-label="Remove video"
    >
      <XCircle className="size-5" />
    </Button>
    <div
      className="mt-2 text-sm text-muted-foreground truncate"
      data-testid="video-file-info"
    >
      {file.name} ({(file.size / (1024 * 1024)).toFixed(2)} MB)
    </div>
  </div>
);

export default VideoPreview;
