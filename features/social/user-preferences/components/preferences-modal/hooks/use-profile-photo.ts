import { useState } from "react";
import { uploadImageToCloudinary } from "@/components/common/image-uploader";
import { toast } from "sonner";

/**
 * Hook for managing profile photo upload state and logic
 */
export const useProfilePhoto = () => {
  const [selectedImageFile, setSelectedImageFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const uploadProfilePhoto = async (): Promise<string | null> => {
    if (!selectedImageFile) {
      return null;
    }

    setIsUploading(true);
    try {
      const uploadedUrl = await uploadImageToCloudinary(selectedImageFile);
      toast.dismiss();
      toast.success("Profile photo uploaded successfully");
      return uploadedUrl;
    } catch (error) {
      toast.dismiss();
      toast.error("Failed to upload profile photo");
      throw error;
    } finally {
      setIsUploading(false);
    }
  };

  const clearSelectedFile = () => {
    setSelectedImageFile(null);
  };

  return {
    selectedImageFile,
    setSelectedImageFile,
    uploadProfilePhoto,
    clearSelectedFile,
    isUploading,
  };
};