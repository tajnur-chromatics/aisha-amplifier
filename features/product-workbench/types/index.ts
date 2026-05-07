// Enums

export enum MediaType {
  Image = 0,
  Video = 1,
  Document = 2,
  Audio = 3,
}

export enum AssetSourceType {
  Upload = 1,
  Generated = 2,
}

export enum WorkbenchGenerationStatusType {
  Draft = 1,
  Queued = 2,
  Running = 3,
  Cancelled = 4,
  Succeeded = 5,
  Failed = 6,
  Expired = 7,
}

export enum GenerationJobType {
  Image = 1,
  Video = 2,
}

export enum AssetStatus {
  Pending = 0,
  Active = 1,
  Archived = 2,
  Deleted = 3,
}

// ProductWorkbench types

export interface ProductWorkbench {
  productWorkbenchId: number;
  name: string | null;
  description: string | null;
  expiresAt: string | null;
}

export interface CreateProductWorkbenchDto {
  name?: string;
  description?: string;
  brandId?: number;
}

export interface UpdateProductWorkbenchDto {
  productWorkbenchId: number;
  name?: string;
  description?: string;
}

export interface ProductWorkbenchParams {
  BrandId: number;
  PageNumber?: number;
  PageSize?: number;
}

// ProductWorkbenchAsset types

export interface ProductWorkbenchAsset {
  productWorkbenchAssetId: number;
  type: MediaType;
  storageUrl: string | null;
  assetSource: AssetSourceType;
  productWorkbenchId: number;
  createdAt?: string | null;
}

export interface CreateProductWorkbenchAssetDto {
  type: MediaType;
  storageUrl?: string;
  assetSource: AssetSourceType;
  productWorkbenchId: number;
}

export interface UpdateProductWorkbenchAssetDto {
  productWorkbenchAssetId: number;
  type: MediaType;
  storageUrl?: string;
  assetSource: AssetSourceType;
}

export interface ProductWorkbenchAssetParams {
  ProductWorkbenchId: number;
  Type?: MediaType;
  AssetSource?: AssetSourceType;
  PageNumber?: number;
  PageSize?: number;
}

// ProductWorkbenchGenerationJob types

export interface ProductWorkbenchGenerationReference {
  type: MediaType;
  url: string | null;
}

export interface ProductWorkbenchGenerationJob {
  productWorkbenchGenerationJobId: number;
  textPrompt: string | null;
  references: ProductWorkbenchGenerationReference[] | null;
  firstFrameUrl: string | null;
  lastFrameUrl: string | null;
  durationSeconds: number | null;
  rawRequestJson: string | null;
  rawResponseJson: string | null;
  status: WorkbenchGenerationStatusType;
  externalJobId: string | null;
  outputUrl: string | null;
  createdAt: string | null;
  completedAt: string | null;
  productWorkbenchId: number;
  referencesJson: string | null;
  type: GenerationJobType;
  error: string | null;
}

export interface CreateProductWorkbenchGenerationJobDto {
  textPrompt?: string;
  references?: ProductWorkbenchGenerationReference[];
  firstFrameUrl?: string;
  lastFrameUrl?: string;
  durationSeconds?: number;
  productWorkbenchId: number;
  type: GenerationJobType;
}

export interface UpdateProductWorkbenchGenerationJobDto {
  productWorkbenchGenerationJobId: number;
  textPrompt?: string;
  references?: ProductWorkbenchGenerationReference[];
  firstFrameUrl?: string;
  lastFrameUrl?: string;
  durationSeconds?: number;
  type?: GenerationJobType;
}

export interface ProductWorkbenchGenerationJobParams {
  ProductWorkbenchId: number;
  Status?: WorkbenchGenerationStatusType;
  Type?: GenerationJobType;
  ExternalJobId?: string;
  PageNumber?: number;
  PageSize?: number;
}

export interface ProductWorkbenchGenerationJobStatus {
  status: WorkbenchGenerationStatusType;
  jobId: string | null;
  error: string | null;
  outputUrl: string | null;
}

// Pagination

export interface PaginationHeader {
  currentPage: number;
  itemsPerPage: number;
  totalItems: number;
  totalPages: number;
}
