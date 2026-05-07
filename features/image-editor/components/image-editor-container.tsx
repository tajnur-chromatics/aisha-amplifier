"use client";

import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { decodeUrl } from "@/lib/utils";
import { EditorProvider } from "../core/editor-context";

const ImageEditorPresentation = dynamic(
  () => import("./image-editor-presentation").then((mod) => mod.ImageEditorPresentation),
  { ssr: false },
);

export function ImageEditorContainer() {
  const searchParams = useSearchParams();
  const [imageUrl, setImageUrl] = useState<string>("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const encodedUrl = searchParams.get("url");

    if (encodedUrl) {
      try {
        const decodedUrl = decodeUrl(encodedUrl);
        setImageUrl(decodedUrl);
      } catch (error) {
        console.error("Failed to decode image URL:", error);
      }
    }

    setIsLoading(false);
  }, [searchParams]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading editor...</p>
        </div>
      </div>
    );
  }

  // Don't render editor until we have a valid imageUrl
  if (!imageUrl) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-destructive text-lg font-semibold">No image URL provided</p>
          <p className="text-muted-foreground mt-2">Please provide a valid image URL</p>
        </div>
      </div>
    );
  }

  // Only render EditorProvider when we have a valid imageUrl
  return (
    <div className="h-full">
      <EditorProvider imageUrl={imageUrl} key={imageUrl}>
        <ImageEditorPresentation imageUrl={imageUrl} />
      </EditorProvider>
    </div>
  );
}
