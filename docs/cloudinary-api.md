# Cloudinary Collection API Endpoints

## Cloudinary Upload Signature Collection

### 1. Generate Cloudinary Upload Signature

**Endpoint:** `/api/cloudinary/generate-signed-upload` (via .NET backend)
**Method:** `POST`
**OperationId:** `GenerateSignedUpload`

**Note:** This endpoint calls the .NET backend at `NEXT_PUBLIC_API_URL`, not the Next.js API route.

**Headers:**
- `Authorization` (string) - Required - Bearer token for authentication

**Response Code:** `200 OK`  
**Response:**
```json
{
  "timestamp": 0,
  "signature": "string",
  "apiKey": "string",
  "cloudName": "string"
}
```

**Error Responses:**
- `401 Unauthorized` - No token provided, token expired, or invalid token
- `500 Internal Server Error` - Server error during signature generation

---

## Upload by Media URL

### 4. Fetch External Media and Upload to Cloudinary

**Endpoint:** `/api/cloudinary/by-mediaurl` (via .NET backend)
**Method:** `POST`
**OperationId:** `FetchMediaUrl`

**Headers:**
- `Authorization` (string) - Required - Bearer token for authentication
- `Content-Type: application/json`

**Request Body:**
```json
{
  "url": "https://example.com/image.jpg"
}
```

**Response Code:** `200 OK`
**Response:**
```json
{
  "url": "https://res.cloudinary.com/{cloudName}/image/upload/v1234567890/aisha/filename.jpg",
  "type": "image"
}
```

**Error Responses:**
- `400 Bad Request` - Invalid URL or failed to fetch media
- `401 Unauthorized` - No token provided, token expired, or invalid token
- `500 Internal Server Error` - Server error during media fetch/upload

---

## Direct Upload to Cloudinary (External API)

### 2. Upload Image to Cloudinary

**Endpoint:** `https://api.cloudinary.com/v1_1/{cloudName}/image/upload`  
**Method:** `POST`  
**OperationId:** `UploadImageToCloudinary`

**Content-Type:** `multipart/form-data`

**Payload:**
```
file: <File> (binary)
api_key: "string"
timestamp: "string" (Unix timestamp)
signature: "string" (SHA256 hash)
folder: "aisha"
```

**Response Code:** `200 OK`  
**Response:**
```json
{
  "secure_url": "https://res.cloudinary.com/{cloudName}/image/upload/v1234567890/aisha/filename.jpg",
  "public_id": "aisha/filename",
  "version": 1234567890,
  "signature": "string",
  "width": 1920,
  "height": 1080,
  "format": "jpg",
  "resource_type": "image",
  "created_at": "2024-01-01T00:00:00Z",
  "bytes": 123456,
  "type": "upload",
  "etag": "string"
}
```

**Supported File Types:**
- `image/jpeg`, `image/jpg`, `image/png`, `image/webp`

**File Size Limit:** 200MB

---

### 3. Upload Video to Cloudinary

**Endpoint:** `https://api.cloudinary.com/v1_1/{cloudName}/video/upload`  
**Method:** `POST`  
**OperationId:** `UploadVideoToCloudinary`

**Content-Type:** `multipart/form-data`

**Payload:**
```
file: <File> (binary)
api_key: "string"
timestamp: "string" (Unix timestamp)
signature: "string" (SHA256 hash)
folder: "aisha"
```

**Response Code:** `200 OK`  
**Response:**
```json
{
  "secure_url": "https://res.cloudinary.com/{cloudName}/video/upload/v1234567890/aisha/filename.mp4",
  "public_id": "aisha/filename",
  "version": 1234567890,
  "signature": "string",
  "width": 1920,
  "height": 1080,
  "format": "mp4",
  "resource_type": "video",
  "created_at": "2024-01-01T00:00:00Z",
  "bytes": 12345678,
  "type": "upload",
  "etag": "string",
  "duration": 30.5
}
```

---

## Upload Flow

### Step-by-Step Process

1. **Get Upload Signature**
   - Call `POST /api/cloudinary/generate-signed-upload` with Bearer token
   - Receive `timestamp`, `signature`, `apiKey`, and `cloudName`

2. **Prepare FormData**
   - Append file, api_key, timestamp, signature, and folder

3. **Upload to Cloudinary**
   - POST to `https://api.cloudinary.com/v1_1/{cloudName}/{resourceType}/upload`
   - Receive response with `secure_url` and metadata

4. **Store URL**
   - Save the `secure_url` in your database or use immediately

---

## Implementation Examples

### Using Cloudinary Service (Recommended)

```typescript
import { cloudinaryService, uploadImageToCloudinary, uploadVideoToCloudinary } from "@/services/cloudinary-service";

// Upload an image
const imageUrl = await uploadImageToCloudinary(file);

// Upload a video
const videoUrl = await uploadVideoToCloudinary(file);

// Or use the service directly for more control
const url = await cloudinaryService.uploadToCloudinary(file, "image");
```

### Upload by Media URL

```typescript
import { cloudinaryService } from "@/services/cloudinary-service";

const result = await cloudinaryService.fetchMediaUrl("https://example.com/image.jpg");
console.log(result.url); // Cloudinary URL
console.log(result.type); // "image" or "video"
```

### Using Shared Media Upload Dialog

```typescript
import { MediaUploadDialog } from "@/components/common/media-uploader";
import { cloudinaryService } from "@/services/cloudinary-service";

function MyComponent() {
  const [open, setOpen] = useState(false);

  return (
    <MediaUploadDialog
      open={open}
      onOpenChange={setOpen}
      onUploadComplete={(urls) => console.log("Uploaded:", urls)}
      uploadToCloudinary={cloudinaryService.uploadToCloudinary}
    />
  );
}
```

### Legacy Import Paths (Backward Compatible)

```typescript
// These still work but are deprecated - use @/services/cloudinary-service instead
import { uploadImageToCloudinary } from "@/components/common/image-uploader/utils";
import { uploadToCloudinary } from "@/lib/cloudinary";
```

```typescript
// Step 1: Get signature
const token = ManageAuthToken.getRawToken();
const sigRes = await fetch("/api/sign-upload", {
  headers: { Authorization: `Bearer ${token}` },
});
const { timestamp, signature, apiKey, cloudName } = await sigRes.json();

// Step 2: Prepare form data
const formData = new FormData();
formData.append("file", file);
formData.append("api_key", apiKey);
formData.append("timestamp", timestamp);
formData.append("signature", signature);
formData.append("folder", "aisha");

// Step 3: Upload
const response = await fetch(
  `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
  { method: "POST", body: formData }
);
const result = await response.json();
const secureUrl = result.secure_url;
```

---

## Error Handling

### Authentication Errors

- **No token:** `401 Unauthorized - No token provided`
- **Expired token:** `401 Unauthorized - Token expired`
- **Invalid token:** `401 Unauthorized - Invalid token`

### Upload Errors

- **Invalid file type:** `Error: Invalid file type. Please upload a JPEG, PNG, or WebP image.`
- **Invalid file content:** `Error: Invalid file content. The file appears to be corrupted or not a valid image.`
- **File too large:** `Error: File size exceeds 200MB. Please upload a smaller image.`
- **Upload failed:** `Error: Failed to upload image to Cloudinary`

---

## Environment Variables

Required environment variables for Cloudinary integration:

- `CLOUDINARY_CLOUD_NAME` - Your Cloudinary cloud name
- `CLOUDINARY_API_KEY` - Your Cloudinary API key
- `CLOUDINARY_API_SECRET` - Your Cloudinary API secret (server-side only)

---

## Security Notes

- **Never expose CLOUDINARY_API_SECRET** in client-side code
- Signature generation happens server-side in `/api/sign-upload` route
- All uploads require valid JWT authentication
- Signature includes timestamp to prevent replay attacks
- Files are uploaded directly to Cloudinary (bypasses your server)

---

## File Validation

### Image Validation

```typescript
const validTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
const maxSize = 200 * 1024 * 1024; // 200MB
```

### MIME Type Verification

The system verifies actual MIME type by reading file headers, not just the declared type:

- PNG: `89504e47`
- JPEG: `ffd8ffe0`, `ffd8ffe1`, `ffd8ffe2`, `ffd8ffe3`, `ffd8ffe8`
- WebP: `52494646` (with additional checks)

---

## Shared Media Upload Component

A reusable `MediaUploadDialog` component is available at `components/common/media-uploader/` that supports:

- Multi-file drag-and-drop upload (images + videos)
- Media URL paste via .NET backend
- Upload progress and validation
- Reusable across all features

See **Implementation Examples** above for usage.

---

*Generated from implementation code and Cloudinary API documentation*
*Last updated: 2026-04-27*
