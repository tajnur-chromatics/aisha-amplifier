import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft,
  Pencil,
  Trash2,
  Star,
  Download,
  ChevronUp,
  ChevronDown,
  Send,
} from "lucide-react";
import { StatusBadge } from "./status-badge";
import { PublishImageDialog } from "./publish-image-dialog";
import type { CustomImageGenerator } from "../types";
import { parseGeneratedImageUrls } from "../services/custom-image-generator.service";
import { ImagePreviewModal } from "./image-preview-modal";
import { useState } from "react";
import { parseBackendTimestamp } from "@/utils/date";

interface ImageData {
  src: string;
  alt?: string;
}

interface CustomImageGeneratorDetailContentProps {
  image: CustomImageGenerator | null;
  isLoading: boolean;
  onBack: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export function CustomImageGeneratorDetailContent({
  image,
  isLoading,
  onBack,
  onEdit,
  onDelete,
}: CustomImageGeneratorDetailContentProps) {
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [initialImageIndex, setInitialImageIndex] = useState(0);
  const [publishDialogOpen, setPublishDialogOpen] = useState(false);

  const [showConfigurations, setShowConfigurations] = useState(
    image ? String(image.status).toLowerCase() !== "completed" : false
  );

  if (isLoading) {
    return (
      <div className="container max-w-4xl mx-auto py-8">
        <div className="flex items-center justify-center py-12">
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!image) {
    return (
      <div className="container max-w-4xl mx-auto py-8">
        <div className="text-center py-12">
          <p className="text-muted-foreground text-lg">
            Image configuration not found
          </p>
        </div>
      </div>
    );
  }

  /**
   * Downloads an image from the given URL
   * @param url - The image URL to download
   * @param index - The index of the image (for filename)
   */
  const handleDownloadImage = async (url: string, index: number) => {
    try {
      // Generate filename first
      const timestamp = new Date().getTime();
      const extension = url.split(".").pop()?.split("?")[0] || "jpg";
      const filename = `${image?.mainSubject.replace(/\s+/g, "_")}_${
        index + 1
      }_${timestamp}.${extension}`;

      try {
        // Try fetch method first (works for same-origin and CORS-enabled URLs)
        const response = await fetch(url);
        if (!response.ok) throw new Error("Fetch failed");

        const blob = await response.blob();
        const blobUrl = window.URL.createObjectURL(blob);

        const link = document.createElement("a");
        link.href = blobUrl;
        link.download = filename;

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(blobUrl);
      } catch (fetchError) {
        // Fallback: Open in new tab if CORS blocks download
        console.warn("Fetch failed, using fallback method:", fetchError);

        // Try direct download link
        const link = document.createElement("a");
        link.href = url;
        link.download = filename;
        link.target = "_blank";
        link.rel = "noopener noreferrer";

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    } catch (error) {
      console.error("Failed to download image:", error);
      alert(
        "Failed to download image. The image will open in a new tab instead."
      );
      window.open(url, "_blank");
    }
  };

  const handleCloseImageModal = () => {
    setIsImageModalOpen(false);
    setInitialImageIndex(0);
  };

  const generatedImageUrls = parseGeneratedImageUrls(
    image.generatedImageUrlsJson
  );
  const generatedImages: ImageData[] = generatedImageUrls.map((url) => ({
    src: url,
    alt: "Generated image",
  }));

  return (
    <div className="container max-w-4xl mx-auto py-8">
      {/* Header */}
      <div className="mb-6">
        <Button variant="ghost" size="sm" onClick={onBack} className="mb-4">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>

        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-3xl font-bold">{image.mainSubject}</h1>
              {image.isFavorite && (
                <Star className="h-6 w-6 text-yellow-500 fill-yellow-500" />
              )}
            </div>
            <div className="flex items-center gap-2">
              <StatusBadge status={image.status} />
              <Badge variant="outline">{image.platform}</Badge>
              <Badge variant="outline">{image.postType}</Badge>
            </div>
          </div>

          <div className="flex gap-2">
            {String(image.status) === "Pending" && (
              <Button variant="outline" onClick={onEdit}>
                <Pencil className="mr-2 h-4 w-4" />
                Edit
              </Button>
            )}
            <Button variant="destructive" onClick={onDelete}>
              <Trash2 className="mr-2 h-4 w-4" />
              Delete
            </Button>
          </div>
        </div>
      </div>

      <div className="space-y-6">
        {/* Generation Details Section */}
        {image.status === "Completed" && generatedImageUrls.length > 0 && (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
              <CardTitle>Generated Images</CardTitle>
              <Button
                size="sm"
                onClick={() => setPublishDialogOpen(true)}
                className="gap-2"
              >
                <Send className="h-4 w-4" />
                Publish Post
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                {generatedImageUrls.map((url, index) => (
                  <div key={index} className="space-y-2">
                    <div
                      className="relative group cursor-pointer"
                      onClick={() => {
                        setInitialImageIndex(index);
                        setIsImageModalOpen(true);
                      }}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setInitialImageIndex(index);
                          setIsImageModalOpen(true);
                        }
                      }}
                    >
                      <img
                        src={url}
                        alt={`Generated image ${index + 1}`}
                        className="w-full rounded-lg border transition-opacity group-hover:opacity-80"
                      />
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/20 rounded-lg">
                        <span className="text-white text-sm font-medium bg-black/60 px-3 py-1 rounded">
                          Click to preview
                        </span>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDownloadImage(url, index);
                      }}
                    >
                      <Download className="mr-2 h-4 w-4" />
                      Download Image
                    </Button>
                  </div>
                ))}
              </div>

              <ImagePreviewModal
                isOpen={isImageModalOpen}
                onClose={handleCloseImageModal}
                images={generatedImages}
                initialIndex={initialImageIndex}
              />

              {image.generatedOnUtc && (
                <div>
                  <h4 className="font-medium mb-2">Generated On</h4>
                  <p className="text-sm text-muted-foreground">
                    {parseBackendTimestamp(image.generatedOnUtc).toLocaleString()}
                  </p>
                </div>
              )}
              {image.modelUsed && (
                <div>
                  <h4 className="font-medium mb-2">Model Used</h4>
                  <p className="text-sm text-muted-foreground">
                    {image.modelUsed}
                  </p>
                </div>
              )}
              {image.actualPromptUsed && (
                <div>
                  <h4 className="font-medium mb-2">Actual Prompt Used</h4>
                  <p className="text-sm text-muted-foreground">
                    {image.actualPromptUsed}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {showConfigurations && (
          <div className="space-y-6 animate-in fade-in slide-in-from-top-4 duration-500">
            {/* Prompt Section */}
            <Card>
              <CardHeader>
                <CardTitle>Prompt Configuration</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-medium mb-2">Main Prompt</h4>
                  <p className="text-sm text-muted-foreground">
                    {image.prompt}
                  </p>
                </div>
                <div>
                  <h4 className="font-medium mb-2">Negative Prompt</h4>
                  <p className="text-sm text-muted-foreground">
                    {image.negativePrompt}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-medium mb-2">Main Subject</h4>
                    <p className="text-sm text-muted-foreground">
                      {image.mainSubject}
                    </p>
                  </div>
                  <div>
                    <h4 className="font-medium mb-2">Background</h4>
                    <p className="text-sm text-muted-foreground">
                      {image.background}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Reference Image Section */}
            <Card>
              <CardHeader>
                <CardTitle>Reference Image</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-medium mb-2">Reference URL</h4>
                  <a
                    href={image.referenceImageUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-primary hover:underline break-all"
                  >
                    {image.referenceImageUrl}
                  </a>
                </div>
                <div>
                  <h4 className="font-medium mb-2">Reference Strength</h4>
                  <p className="text-sm text-muted-foreground">
                    {image.referenceStrength.toFixed(2)}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Style & Mood Section */}
            <Card>
              <CardHeader>
                <CardTitle>Style & Mood</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-medium mb-2">Mood</h4>
                    <Badge>{image.mood}</Badge>
                  </div>
                  <div>
                    <h4 className="font-medium mb-2">Art Style</h4>
                    <Badge>{image.artStyle}</Badge>
                  </div>
                </div>
                <div>
                  <h4 className="font-medium mb-2">Color Scheme</h4>
                  <p className="text-sm text-muted-foreground">
                    {image.colorScheme}
                  </p>
                </div>
                <div>
                  <h4 className="font-medium mb-2">Creativity Level</h4>
                  <p className="text-sm text-muted-foreground">
                    {image.creativityLevel.toFixed(2)}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Composition & Lighting Section */}
            <Card>
              <CardHeader>
                <CardTitle>Composition & Lighting</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <h4 className="font-medium mb-2">Composition</h4>
                    <p className="text-sm text-muted-foreground">
                      {image.composition}
                    </p>
                  </div>
                  <div>
                    <h4 className="font-medium mb-2">Lighting</h4>
                    <p className="text-sm text-muted-foreground">
                      {image.lighting}
                    </p>
                  </div>
                  <div>
                    <h4 className="font-medium mb-2">View Angle</h4>
                    <p className="text-sm text-muted-foreground">
                      {image.viewAngle}
                    </p>
                  </div>
                </div>
                <div>
                  <h4 className="font-medium mb-2">Effects</h4>
                  <p className="text-sm text-muted-foreground">
                    {image.effects}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Output Settings Section */}
            <Card>
              <CardHeader>
                <CardTitle>Output Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <h4 className="font-medium mb-2">Aspect Ratio</h4>
                    <p className="text-sm text-muted-foreground">
                      {image.aspectRatio}
                    </p>
                  </div>
                  <div>
                    <h4 className="font-medium mb-2">Quality</h4>
                    <p className="text-sm text-muted-foreground">
                      {image.quality}
                    </p>
                  </div>
                  <div>
                    <h4 className="font-medium mb-2">Count</h4>
                    <p className="text-sm text-muted-foreground">
                      {image.count} image{image.count > 1 ? "s" : ""}
                    </p>
                  </div>
                </div>
                <div>
                  <h4 className="font-medium mb-2">Remove Background</h4>
                  <Badge
                    variant={image.removeBackground ? "default" : "secondary"}
                  >
                    {image.removeBackground ? "Yes" : "No"}
                  </Badge>
                </div>
              </CardContent>
            </Card>

            {/* Text Overlay Section */}
            {image.includeText && (
              <Card>
                <CardHeader>
                  <CardTitle>Text Overlay</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h4 className="font-medium mb-2">Text Content</h4>
                    <p className="text-sm text-muted-foreground">
                      {image.textContent}
                    </p>
                  </div>
                  <div>
                    <h4 className="font-medium mb-2">Text Style</h4>
                    <Badge>{image.textStyle}</Badge>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Brand Styling Section */}
            <Card>
              <CardHeader>
                <CardTitle>Brand Styling</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-medium mb-2">Brand Colors</h4>
                  <div className="flex items-center gap-2">
                    {image.brandColors.split(",").map((color, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <div
                          className="w-8 h-8 rounded border"
                          style={{ backgroundColor: color.trim() }}
                        />
                        <span className="text-sm text-muted-foreground">
                          {color.trim()}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <h4 className="font-medium mb-2">Brand Style</h4>
                  <p className="text-sm text-muted-foreground">
                    {image.brandStyle}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Failure Reason */}
            {image.status === "Failed" && image.failureReason && (
              <Card className="border-destructive">
                <CardHeader>
                  <CardTitle className="text-destructive">
                    Failure Reason
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    {image.failureReason}
                  </p>
                </CardContent>
              </Card>
            )}

            {/* User Notes Section */}
            <Card>
              <CardHeader>
                <CardTitle>Additional Notes</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  {image.userNotes}
                </p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Toggle Button */}
        <div className="flex justify-center">
          <Button
            variant="outline"
            onClick={() => setShowConfigurations(!showConfigurations)}
            className="w-full"
          >
            {showConfigurations ? (
              <>
                <ChevronUp className="mr-2 h-4 w-4" />
                Hide Details
              </>
            ) : (
              <>
                <ChevronDown className="mr-2 h-4 w-4" />
                View Details
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Publish Image Dialog */}
      <PublishImageDialog
        open={publishDialogOpen}
        onOpenChange={setPublishDialogOpen}
        customImageGeneratorId={image.customImageGeneratorId}
      />
    </div>
  );
}
