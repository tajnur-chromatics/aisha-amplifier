/**
 * Image validation utilities
 * Provides MIME type verification and file validation
 */

/**
 * Get actual MIME type by reading file header
 * @param file - The file to check
 * @returns Promise with the actual MIME type
 */
export async function getActualMimeType(file: File): Promise<string> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onloadend = function (e) {
      if (e.target?.readyState === FileReader.DONE) {
        const arr = new Uint8Array(e.target.result as ArrayBuffer).subarray(0, 4);
        let header = "";
        for (let i = 0; i < arr.length; i++) {
          header += arr[i].toString(16);
        }

        // Check file signatures
        let type = "unknown";
        switch (header) {
          case "89504e47":
            type = "image/png";
            break;
          case "ffd8ffe0":
          case "ffd8ffe1":
          case "ffd8ffe2":
          case "ffd8ffe3":
          case "ffd8ffe8":
            type = "image/jpeg";
            break;
          case "52494646":
            // Additional check for WebP
            if (file.type === "image/webp") {
              type = "image/webp";
            }
            break;
          default:
            type = "unknown";
            break;
        }
        resolve(type);
      }
    };
    reader.readAsArrayBuffer(file.slice(0, 4));
  });
}

/**
 * Validate image file type and size
 * @param file - The file to validate
 * @returns Promise<boolean> indicating if file is valid
 */
export async function validateImageFile(file: File): Promise<boolean> {
  const validTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
  const maxSize = 100 * 1024 * 1024; // 100MB

  // Check declared MIME type first
  if (!validTypes.includes(file.type)) {
    throw new Error("Invalid file type. Please upload a JPEG, PNG, or WebP image.");
  }

  // Verify actual MIME type by reading file header
  const actualType = await getActualMimeType(file);
  if (actualType === "unknown" || !validTypes.includes(actualType)) {
    throw new Error("Invalid file content. The file appears to be corrupted or not a valid image.");
  }

  // Check file size
  if (file.size > maxSize) {
    throw new Error("File size exceeds 100MB. Please upload a smaller image.");
  }

  return true;
}
