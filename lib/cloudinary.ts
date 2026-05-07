/**
 * @deprecated Use @/services/cloudinary-service instead
 * This module is kept for backward compatibility
 */

import { cloudinaryService, uploadImageToCloudinary, uploadVideoToCloudinary } from "@/services/cloudinary-service";

// Re-export for backward compatibility
export const uploadToCloudinary = cloudinaryService.uploadToCloudinary;
export { uploadImageToCloudinary, uploadVideoToCloudinary, cloudinaryService };
