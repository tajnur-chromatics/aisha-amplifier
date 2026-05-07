# Product Studio API Endpoints

## ProductWorkbench Collection

### 1. Create ProductWorkbench

**Endpoint:** `/api/ProductWorkbench`  
**Method:** `POST`  
**OperationId:** `CreateProductWorkbench`

**Payload:**
```json
{
  "name": "string",
  "description": "string",
  "brandId": 0
}
```

**Response Code:** `200 OK`  
**Response:** Unknown

---

### 2. Get All ProductWorkbenches

**Endpoint:** `/api/ProductWorkbench`  
**Method:** `GET`  
**OperationId:** `GetAllProductWorkbench`

**Query Parameters:**
- `BrandId` (integer, int64) - Required
- `PageNumber` (integer, int32) - Optional
- `PageSize` (integer, int32) - Optional

**Response Code:** `200 OK`  
**Response:**
```json
[
  {
    "productWorkbenchId": 0,
    "name": "string",
    "description": "string",
    "expiresAt": "2024-01-01T00:00:00Z"
  }
]
```

**Headers:**
- Pagination: `{...}`

---

### 3. Get ProductWorkbench by ID

**Endpoint:** `/api/ProductWorkbench/{id}`  
**Method:** `GET`  
**OperationId:** `GetProductWorkbench`

**Path Parameters:**
- `id` (integer, int64) - Required

**Response Code:** `200 OK`  
**Response:**
```json
{
  "productWorkbenchId": 0,
  "name": "string",
  "description": "string",
  "expiresAt": "2024-01-01T00:00:00Z"
}
```

---

### 4. Update ProductWorkbench

**Endpoint:** `/api/ProductWorkbench`  
**Method:** `PUT`  
**OperationId:** `UpdateProductWorkbench`

**Payload:**
```json
{
  "productWorkbenchId": 0,
  "name": "string",
  "description": "string"
}
```

**Response Code:** `200 OK`  
**Response:** Unknown

---

### 5. Delete ProductWorkbench

**Endpoint:** `/api/ProductWorkbench/{id}`  
**Method:** `DELETE`  
**OperationId:** `DeleteProductWorkbench`

**Path Parameters:**
- `id` (integer, int64) - Required

**Response Code:** `200 OK`  
**Response:** Unknown

---

## ProductWorkbenchAsset Collection

### 1. Create ProductWorkbenchAsset

**Endpoint:** `/api/ProductWorkbenchAsset`  
**Method:** `POST`  
**OperationId:** `CreateProductWorkbenchAsset`

**Payload:**
```json
{
  "type": 0,
  "storageUrl": "string",
  "assetSource": 1,
  "productWorkbenchId": 0
}
```

**Response Code:** `200 OK`  
**Response:** Unknown

**Enums:**
- `type` (MediaType): `0` (Image), `1` (Video), `2` (Document)
- `assetSource` (AssetSourceType): `1` (Upload), `2` (Generated)

---

### 2. Get All ProductWorkbenchAssets

**Endpoint:** `/api/ProductWorkbenchAsset`  
**Method:** `GET`  
**OperationId:** `GetAllProductWorkbenchAsset`

**Query Parameters:**
- `ProductWorkbenchId` (integer, int64) - Required
- `Type` (MediaType enum) - Optional
- `AssetSource` (AssetSourceType enum) - Optional
- `PageNumber` (integer, int32) - Optional
- `PageSize` (integer, int32) - Optional

**Response Code:** `200 OK`  
**Response:**
```json
[
  {
    "productWorkbenchAssetId": 0,
    "type": 0,
    "storageUrl": "string",
    "assetSource": 1,
    "productWorkbenchId": 0
  }
]
```

**Headers:**
- Pagination: `{...}`

---

### 3. Get ProductWorkbenchAsset by ID

**Endpoint:** `/api/ProductWorkbenchAsset/{id}`  
**Method:** `GET`  
**OperationId:** `GetProductWorkbenchAsset`

**Path Parameters:**
- `id` (integer, int64) - Required

**Response Code:** `200 OK`  
**Response:**
```json
{
  "productWorkbenchAssetId": 0,
  "type": 0,
  "storageUrl": "string",
  "assetSource": 1,
  "productWorkbenchId": 0
}
```

---

### 4. Update ProductWorkbenchAsset

**Endpoint:** `/api/ProductWorkbenchAsset`  
**Method:** `PUT`  
**OperationId:** `UpdateProductWorkbenchAsset`

**Payload:**
```json
{
  "productWorkbenchAssetId": 0,
  "type": 0,
  "storageUrl": "string",
  "assetSource": 1
}
```

**Response Code:** `200 OK`  
**Response:** Unknown

---

### 5. Delete ProductWorkbenchAsset

**Endpoint:** `/api/ProductWorkbenchAsset/{id}`  
**Method:** `DELETE`  
**OperationId:** `DeleteProductWorkbenchAsset`

**Path Parameters:**
- `id` (integer, int64) - Required

**Response Code:** `200 OK`  
**Response:** Unknown

---

## ProductWorkbenchGenerationJob Collection

### 1. Create ProductWorkbenchGenerationJob

**Endpoint:** `/api/ProductWorkbenchGenerationJob`  
**Method:** `POST`  
**OperationId:** `CreateProductWorkbenchGenerationJob`

**Payload:**
```json
{
  "textPrompt": "string",
  "references": [
    {
      "type": 0,
      "url": "string"
    }
  ],
  "firstFrameUrl": "string",
  "lastFrameUrl": "string",
  "durationSeconds": 0,
  "productWorkbenchId": 0,
  "type": 1
}
```

**Response Code:** `200 OK`  
**Response:** Unknown

**Enums:**
- `references[].type` (MediaType): `0` (Image), `1` (Video), `2` (Document)
- `type` (GenerationJobType): `1` (Image), `2` (Video)

---

### 2. Get All ProductWorkbenchGenerationJobs

**Endpoint:** `/api/ProductWorkbenchGenerationJob`  
**Method:** `GET`  
**OperationId:** `GetAllProductWorkbenchGenerationJob`

**Query Parameters:**
- `ProductWorkbenchId` (integer, int64) - Required
- `Status` (WorkbenchGenerationStatusType enum) - Optional
- `ExternalJobId` (string) - Optional
- `PageNumber` (integer, int32) - Optional
- `PageSize` (integer, int32) - Optional

**Response Code:** `200 OK`  
**Response:**
```json
[
  {
    "productWorkbenchGenerationJobId": 0,
    "textPrompt": "string",
    "references": [
      {
        "type": 0,
        "url": "string"
      }
    ],
    "firstFrameUrl": "string",
    "lastFrameUrl": "string",
    "durationSeconds": 0,
    "rawRequestJson": "string",
    "rawResponseJson": "string",
    "status": 1,
    "externalJobId": "string",
    "outputUrl": "string",
    "completedAt": "2024-01-01T00:00:00Z",
    "productWorkbenchId": 0,
    "referencesJson": "string",
    "type": 1
  }
]
```

**Headers:**
- Pagination: `{...}`

---

### 3. Get ProductWorkbenchGenerationJob by ID

**Endpoint:** `/api/ProductWorkbenchGenerationJob/{id}`  
**Method:** `GET`  
**OperationId:** `GetProductWorkbenchGenerationJob`

**Path Parameters:**
- `id` (integer, int64) - Required

**Response Code:** `200 OK`  
**Response:**
```json
{
  "productWorkbenchGenerationJobId": 0,
  "textPrompt": "string",
  "references": [
    {
      "type": 0,
      "url": "string"
    }
  ],
  "firstFrameUrl": "string",
  "lastFrameUrl": "string",
  "durationSeconds": 0,
  "rawRequestJson": "string",
  "rawResponseJson": "string",
  "status": 1,
  "externalJobId": "string",
  "outputUrl": "string",
  "completedAt": "2024-01-01T00:00:00Z",
  "productWorkbenchId": 0,
  "referencesJson": "string",
  "type": 1
}
```

---

### 4. Update ProductWorkbenchGenerationJob

**Endpoint:** `/api/ProductWorkbenchGenerationJob`  
**Method:** `PUT`  
**OperationId:** `UpdateProductWorkbenchGenerationJob`

**Payload:**
```json
{
  "productWorkbenchGenerationJobId": 0,
  "textPrompt": "string",
  "references": [
    {
      "type": 0,
      "url": "string"
    }
  ],
  "firstFrameUrl": "string",
  "lastFrameUrl": "string",
  "durationSeconds": 0,
  "type": 1
}
```

**Response Code:** `200 OK`  
**Response:** Unknown

---

### 5. Delete ProductWorkbenchGenerationJob

**Endpoint:** `/api/ProductWorkbenchGenerationJob/{id}`  
**Method:** `DELETE`  
**OperationId:** `DeleteProductWorkbenchGenerationJob`

**Path Parameters:**
- `id` (integer, int64) - Required

**Response Code:** `200 OK`  
**Response:** Unknown

---

### 6. Start ProductWorkbenchGenerationJob

**Endpoint:** `/api/ProductWorkbenchGenerationJob/{id}/start`  
**Method:** `POST`  
**OperationId:** `StartProductWorkbenchGenerationJob`

**Path Parameters:**
- `id` (integer, int64) - Required

**Response Code:** `200 OK`  
**Response:**
```json
{
  "status": 1,
  "jobId": "string",
  "error": "string",
  "outputUrl": "string"
}
```

---

### 7. Get ProductWorkbenchGenerationJob Status

**Endpoint:** `/api/ProductWorkbenchGenerationJob/{id}/status`  
**Method:** `GET`  
**OperationId:** `GetProductWorkbenchGenerationJobStatus`

**Path Parameters:**
- `id` (integer, int64) - Required

**Response Code:** `200 OK`  
**Response:**
```json
{
  "status": 1,
  "jobId": "string",
  "error": "string",
  "outputUrl": "string"
}
```

---

### 8. Handle ProductWorkbenchGenerationJob Webhook

**Endpoint:** `/api/ProductWorkbenchGenerationJob/webhook`  
**Method:** `POST`  
**OperationId:** `HandleProductWorkbenchGenerationJobWebhook`

**Query Parameters:**
- `token` (string) - Required

**Payload:** Unknown (webhook payload from external service)

**Response Code:** `200 OK`  
**Response:** Unknown

---

### 9. Generate ProductWorkbenchGenerationJob Image

**Endpoint:** `/api/ProductWorkbenchGenerationJob/{id}/image`  
**Method:** `POST`  
**OperationId:** `GenerateProductWorkbenchGenerationJobImage`

**Path Parameters:**
- `id` (integer, int64) - Required

**Response Code:** `200 OK`  
**Response:** Image (binary data)

---

## Enum Reference

### MediaType
- `0` - Image
- `1` - Video  
- `2` - Document

### AssetSourceType
- `1` - Upload
- `2` - Generated

### WorkbenchGenerationStatusType
- `1` - Pending
- `2` - Queued
- `3` - Processing
- `4` - Completed
- `5` - Failed
- `6` - Cancelled
- `7` - Timeout

### GenerationJobType
- `1` - Image
- `2` - Video

### AssetStatus
- `0` - Pending
- `1` - Active
- `2` - Archived
- `3` - Deleted

---

*Generated from Swagger JSON: https://aisha-dev-api.chromatics.ai/swagger/v1/swagger.json*  
*Last updated: 2026-04-25*
