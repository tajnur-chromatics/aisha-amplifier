"use client";

import React from "react";
import { Control } from "react-hook-form";
import { FormImageUploader } from "@/components/common/image-uploader";
import { PreferencesFormValues } from "@/features/social/user-preferences/validation";

interface ProfilePhotoSectionProps {
  control: Control<PreferencesFormValues>;
  onFileSelect: (file: File | null) => void;
}

export const ProfilePhotoSection: React.FC<ProfilePhotoSectionProps> = ({
  control,
  onFileSelect,
}) => {
  return (
    <div className="space-y-4">
      <FormImageUploader
        name="facePhotoUrl"
        control={control}
        label="Profile Photo"
        onFileSelect={onFileSelect}
      />
    </div>
  );
};