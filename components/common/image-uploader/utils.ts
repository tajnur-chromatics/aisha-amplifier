/**
 * @deprecated Use @/services/cloudinary-service instead
 * This module is kept for backward compatibility
 */

// Re-export from cloudinary service for backward compatibility
export {
  cloudinaryService,
  uploadImageToCloudinary,
  uploadVideoToCloudinary,
} from "@/services/cloudinary-service";

// Re-export image validation functions
export { getActualMimeType, validateImageFile } from "./validation-utils";
