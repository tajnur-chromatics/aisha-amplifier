import { XCircle } from "lucide-react";
import React from "react";

import { Button } from "@/components/ui/button";

interface AudioPreviewProps {
  file: File;
  previewUrl: string;
  onRemove?: (e: React.MouseEvent<HTMLButtonElement>) => void;
}

export const AudioPreview: React.FC<AudioPreviewProps> = ({
  file,
  previewUrl,
  onRemove,
}) => (
  <div className="relative group" data-testid="audio-preview-container">
    <div className="flex flex-col items-center mb-3">
      {/* <Music className="size-10 text-primary mb-2" />{" "} */}
      <audio
        src={previewUrl}
        controls
        className="w-full max-w-80"
        data-testid="audio-preview"
      />
    </div>
    {onRemove && (
      <Button
        variant="destructive"
        size="icon"
        className="absolute top-2 right-2 opacity-70 group-hover:opacity-100 transition-opacity"
        onClick={onRemove}
        data-testid="remove-audio-button"
        aria-label="Remove audio"
      >
        <XCircle className="size-5" />
      </Button>
    )}
    <div
      className="mt-2 text-sm text-muted-foreground truncate"
      data-testid="audio-file-info"
    >
      {file.name} ({(file.size / (1024 * 1024)).toFixed(2)} MB)
    </div>
  </div>
);

export default AudioPreview;
