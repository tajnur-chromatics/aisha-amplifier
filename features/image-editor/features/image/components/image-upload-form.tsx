"use client";

import { ImageIcon, Link as LinkIcon, Loader2, Upload } from "lucide-react";
import Image from "next/image";
import { ChangeEvent, DragEvent, useRef, useState } from "react";
import { uploadImageToCloudinary, validateImageFile } from "@/components/common/image-uploader/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";

interface ImageUploadFormProps {
  onImageAdded: (imageUrl: string) => void;
  onCancel: () => void;
}

export function ImageUploadForm({ onImageAdded, onCancel }: ImageUploadFormProps) {
  // File upload state
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string>("");
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // URL paste state
  const [imageUrl, setImageUrl] = useState("");
  const [urlError, setUrlError] = useState<string>("");
  const [isValidatingUrl, setIsValidatingUrl] = useState(false);

  // Drag and drop state
  const [isDragging, setIsDragging] = useState(false);

  // Handle file selection
  const handleFileSelect = async (file: File) => {
    setFileError("");
    setSelectedFile(null);
    setFilePreview(null);

    try {
      const isValid = await validateImageFile(file);
      if (!isValid) {
        setFileError("Invalid file. Please upload JPEG, PNG, or WebP image.");
        return;
      }

      setSelectedFile(file);

      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setFilePreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Failed to validate file";
      setFileError(message);
    }
  };

  const handleFileInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);

    const file = e.dataTransfer.files[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleFileUpload = async () => {
    if (!selectedFile) return;

    setIsUploading(true);
    setFileError("");

    try {
      const imageUrl = await uploadImageToCloudinary(selectedFile);
      onImageAdded(imageUrl);
      // Reset form
      setSelectedFile(null);
      setFilePreview(null);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Failed to upload image";
      setFileError(message);
    } finally {
      setIsUploading(false);
    }
  };

  // Handle URL paste
  const validateImageUrl = (url: string): Promise<boolean> => {
    return new Promise((resolve) => {
      const img = new window.Image();
      img.onload = () => resolve(true);
      img.onerror = () => resolve(false);
      img.src = url;
    });
  };

  const handleUrlSubmit = async () => {
    if (!imageUrl.trim()) {
      setUrlError("Please enter an image URL");
      return;
    }

    // Basic URL format validation
    try {
      new URL(imageUrl);
    } catch {
      setUrlError("Please enter a valid URL");
      return;
    }

    setIsValidatingUrl(true);
    setUrlError("");

    try {
      const isValid = await validateImageUrl(imageUrl);
      if (!isValid) {
        setUrlError("Failed to load image from URL. Please check the URL.");
        return;
      }

      onImageAdded(imageUrl);
      // Reset form
      setImageUrl("");
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Failed to validate URL";
      setUrlError(message);
    } finally {
      setIsValidatingUrl(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* File Upload Section */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Upload className="h-5 w-5" />
          <h3 className="font-medium">Upload Image File</h3>
        </div>

        {/* Drag and Drop Zone */}
        <div
          onClick={() => fileInputRef.current?.click()}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`
            relative border-2 border-dashed rounded-lg p-8
            flex flex-col items-center justify-center gap-4
            cursor-pointer transition-colors
            ${isDragging ? "border-primary bg-primary/5" : "border-muted-foreground/25 hover:border-primary/50"}
            ${filePreview ? "min-h-[200px]" : "min-h-[150px]"}
          `}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileInputChange}
            className="hidden"
          />

          {filePreview ? (
            <div className="space-y-2 text-center">
              <Image
                src={filePreview}
                alt="Preview"
                width={300}
                height={150}
                className="max-h-[150px] w-auto rounded"
                unoptimized
              />
              <p className="text-sm text-muted-foreground">{selectedFile?.name}</p>
            </div>
          ) : (
            <>
              <ImageIcon className="h-12 w-12 text-muted-foreground" />
              <div className="text-center">
                <p className="text-sm font-medium">Click to browse or drag and drop</p>
                <p className="text-xs text-muted-foreground mt-1">JPEG, PNG, or WebP (max 100MB)</p>
              </div>
            </>
          )}
        </div>

        {fileError && <p className="text-sm text-destructive">{fileError}</p>}

        {selectedFile && (
          <Button onClick={handleFileUpload} disabled={isUploading} className="w-full">
            {isUploading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Uploading...
              </>
            ) : (
              "Upload & Add to Canvas"
            )}
          </Button>
        )}
      </div>

      <Separator />

      {/* URL Paste Section */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <LinkIcon className="h-5 w-5" />
          <h3 className="font-medium">Paste Image URL</h3>
        </div>

        <div className="space-y-2">
          <Input
            type="url"
            placeholder="https://example.com/image.jpg"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            disabled={isValidatingUrl}
          />

          {urlError && <p className="text-sm text-destructive">{urlError}</p>}
        </div>

        <Button onClick={handleUrlSubmit} disabled={!imageUrl.trim() || isValidatingUrl} className="w-full">
          {isValidatingUrl ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Validating...
            </>
          ) : (
            "Add from URL"
          )}
        </Button>
      </div>

      <Separator />

      <Button variant="outline" onClick={onCancel} className="w-full">
        Cancel
      </Button>
    </div>
  );
}
