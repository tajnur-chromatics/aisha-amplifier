/**
 * Simulates a file upload process
 * @param setIsUploading - State setter for upload status
 * @param setUploadProgress - State setter for upload progress
 * @param duration - Total duration in ms (default: 2000)
 * @param steps - Number of progress updates (default: 10)
 */
export const simulateUpload = ({
  setIsUploading,
  setUploadProgress,
  duration = 2000,
  steps = 10,
}: {
  setIsUploading: React.Dispatch<React.SetStateAction<boolean>>;
  setUploadProgress: React.Dispatch<React.SetStateAction<number>>;
  duration?: number;
  steps?: number;
}) => {
  setIsUploading(true);
  setUploadProgress(0);

  const increment = 100 / steps;
  const interval = duration / steps;
  let progress = 0;

  const timer = setInterval(() => {
    progress += increment;
    if (progress <= 100) {
      setUploadProgress(progress);
    } else {
      clearInterval(timer);
      setIsUploading(false);
    }
  }, interval);

  // Return a cleanup function
  return () => clearInterval(timer);
};

/**
 * Creates an object URL for a file and returns a cleanup function
 * @param file - The file to create a URL for
 * @param setPreviewUrl - State setter for the preview URL
 * @returns Cleanup function to revoke the object URL
 */
export const createFilePreview = (
  file: File | undefined,
  setPreviewUrl: React.Dispatch<React.SetStateAction<string | null>>
) => {
  if (file) {
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }

  setPreviewUrl(null);
  return () => {};
};
