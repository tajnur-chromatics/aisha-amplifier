"use client";

import React from "react";
import { Controller, Control } from "react-hook-form";
import { ImageUploader } from "./image-uploader";

interface FormImageUploaderProps {
  name: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  control: Control<any>;
  label?: string;
  defaultValue?: string;
  onFileSelect?: (file: File | null) => void;
}

/**
 * React Hook Form wrapper for ImageUploader
 * Handles integration with form state and validation
 */
export const FormImageUploader: React.FC<FormImageUploaderProps> = ({
  name,
  control,
  label = "Profile Photo",
  defaultValue,
  onFileSelect,
}) => {
  return (
    <Controller
      name={name}
      control={control}
      defaultValue={defaultValue || ""}
      render={({ field }) => (
        <ImageUploader
          value={field.value}
          onChange={(file) => {
            // Call the parent's file select handler if provided
            if (onFileSelect) {
              onFileSelect(file);
            }
            // For form state, we handle the URL
            if (!file) {
              field.onChange(""); // Clear if file is removed
            }
            // Keep existing value when file is selected (URL stays until upload)
            // The parent component handles the actual file upload
          }}
          label={label}
        />
      )}
    />
  );
};
