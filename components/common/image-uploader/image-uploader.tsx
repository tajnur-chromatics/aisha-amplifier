"use client";

import React, { useState, useRef, useEffect } from "react";
import { Label } from "@radix-ui/react-label";
import { UploadPlaceholder } from "./upload-placeholder";
import { ImagePreview } from "./image-preview";

interface ImageUploaderProps {
  value?: string; // Existing URL from database
  onChange: (file: File | null) => void; // Callback when new image is selected
  label?: string;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  value,
  onChange,
  label = "Profile Photo",
}) => {
  const [imagePreview, setImagePreview] = useState<string | null>(value || null);
  const [isNewFileLoading, setIsNewFileLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Set preview from existing URL on mount or when value changes
  useEffect(() => {
    if (value) {
      setImagePreview(value);
    }
  }, [value]);

  const handleImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setIsNewFileLoading(true);
      // Create preview URL
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target?.result as string);
        setIsNewFileLoading(false);
      };
      reader.readAsDataURL(file);

      // Notify parent component about the file selection
      onChange(file);
    }
  };

  const handleEdit = () => {
    fileInputRef.current?.click();
  };

  const handleDelete = () => {
    setImagePreview(null);
    setIsNewFileLoading(false);
    onChange(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleOpenDialog = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="space-y-4">
      <Label className="mb-2 text-md">{label}</Label>

      {!imagePreview ? (
        <UploadPlaceholder onUploadClick={handleOpenDialog} />
      ) : (
        <ImagePreview
          src={imagePreview}
          onEdit={handleEdit}
          onDelete={handleDelete}
          isLoading={isNewFileLoading}
          alt={label}
        />
      )}

      {/* Hidden File Input */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleImageSelect}
        accept="image/*"
        className="hidden"
      />
    </div>
  );
};