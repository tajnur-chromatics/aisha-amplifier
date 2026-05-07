"use client";

import { Link as LinkIcon, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { cloudinaryService } from "@/services/cloudinary-service";

import { getMediaTypeFromUrl, isValidMediaUrl, type MediaType } from "./utils";

interface UrlPasteInputProps {
  onUrlAdded: (item: { id: string; url: string; preview: string; mediaType: "image" | "video" | "audio" }) => void;
  disabled?: boolean;
  /** Restrict accepted media to a single type. URLs of other types get rejected. */
  acceptedMediaType?: MediaType;
}

const TYPE_LABEL: Record<MediaType, string> = {
  image: "image",
  video: "video",
  audio: "audio",
};

export function UrlPasteInput({ onUrlAdded, disabled = false, acceptedMediaType }: UrlPasteInputProps) {
  const [url, setUrl] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [imageLoaded, setImageLoaded] = useState(false);

  const handleUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setUrl(value);
    setError(null);

    if (isValidMediaUrl(value)) {
      setPreview(value);
      setImageLoaded(false);
    } else {
      setPreview(null);
      setImageLoaded(false);
    }
  };

  const handleSubmit = async () => {
    if (!url.trim()) {
      setError("Please enter a media URL");
      return;
    }

    if (!isValidMediaUrl(url)) {
      setError("Please enter a valid URL (http:// or https://)");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const cloudinaryUrl = await cloudinaryService.fetchMediaUrl(url.trim());
      const mediaType = getMediaTypeFromUrl(cloudinaryUrl || url);

      if (acceptedMediaType && mediaType !== acceptedMediaType) {
        const msg = `Only ${TYPE_LABEL[acceptedMediaType]} URLs allowed here`;
        setError(msg);
        toast.error(msg);
        return;
      }

      onUrlAdded({
        id: crypto.randomUUID(),
        url: cloudinaryUrl || url,
        preview: cloudinaryUrl || url,
        mediaType,
      });

      // Reset form
      setUrl("");
      setPreview(null);
      setImageLoaded(false);
      toast.success("Media URL added successfully");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to fetch media";
      setError(message);
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !isLoading && !disabled) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="space-y-4">
      {/* URL Input Section */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <LinkIcon className="h-5 w-5 text-muted-foreground" />
          <h3 className="font-medium">Paste Media URL</h3>
        </div>

        <div className="space-y-2">
          <Input
            type="url"
            placeholder={
              acceptedMediaType === "image"
                ? "https://example.com/image.jpg"
                : acceptedMediaType === "video"
                  ? "https://example.com/video.mp4"
                  : acceptedMediaType === "audio"
                    ? "https://example.com/track.mp3"
                    : "https://example.com/image.jpg or https://example.com/video.mp4"
            }
            value={url}
            onChange={handleUrlChange}
            onKeyDown={handleKeyDown}
            disabled={disabled || isLoading}
            className={error ? "border-destructive" : ""}
          />

          {error && <p className="text-sm text-destructive">{error}</p>}
        </div>

        <Button onClick={handleSubmit} disabled={!url.trim() || isLoading || disabled} className="w-full">
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Fetching...
            </>
          ) : (
            "Add from URL"
          )}
        </Button>
      </div>

      {/* Preview Section */}
      {preview && (
        <div className="space-y-2">
          <p className="text-sm font-medium">Preview</p>
          <div className="relative rounded-lg border border-muted overflow-hidden bg-muted/50">
            {getMediaTypeFromUrl(preview) === "video" ? (
              <div className="flex items-center justify-center h-32">
                <p className="text-sm text-muted-foreground">Video preview</p>
              </div>
            ) : (
              <>
                {/* Skeleton while image is loading */}
                {!imageLoaded && <Skeleton className="absolute inset-0 rounded-none" />}
                {/* Plain <img> is intentional: users paste arbitrary external hosts that
                are not whitelisted in next.config.ts `images.remotePatterns`, which
                would cause next/image to throw at runtime. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={preview}
                  alt="URL Preview"
                  className={cn(
                    "w-full h-auto max-h-[150px] object-contain transition-opacity duration-300",
                    imageLoaded ? "opacity-100" : "opacity-0",
                  )}
                  onLoad={() => setImageLoaded(true)}
                />
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
