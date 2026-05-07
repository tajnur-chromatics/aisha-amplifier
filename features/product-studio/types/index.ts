// ---------------------------------------------------------------------------
// Product Studio - Types
// ---------------------------------------------------------------------------

/** Processing pipeline: Uploaded -> Processing -> Ready | Failed */
export enum AssetStatus {
  /** Initial state after file URL is saved */
  Uploaded = 0,
  /** AI is analyzing the asset (generating tags + description) */
  Processing = 1,
  /** Analysis complete - tags and description available */
  Ready = 2,
  /** Analysis failed - see processingError for details */
  Failed = 3,
}

export enum MediaType {
  Image = 0,
  Video = 1,
  Audio = 2,
}

export enum AssetType {
  General = 0,
  Product = 1,
  Clip = 2,
  Avatar = 3,
  Audio = 4,
}

/** How the asset was originally created / ingested */
export enum CreatedBySource {
  UserUpload = 0,
  FacebookDataCollection = 1,
  InstagramDataCollection = 2,
  SystemGenerated = 3,
}

export const ASSET_STATUS_LABELS: Record<AssetStatus, string> = {
  [AssetStatus.Uploaded]: "Uploaded",
  [AssetStatus.Processing]: "Analyzing...",
  [AssetStatus.Ready]: "Ready",
  [AssetStatus.Failed]: "Failed",
};

export const ASSET_TYPE_LABELS: Record<AssetType, string> = {
  [AssetType.General]: "General",
  [AssetType.Product]: "Product",
  [AssetType.Clip]: "Clip",
  [AssetType.Avatar]: "Avatar",
  [AssetType.Audio]: "Audio",
};

// --- Asset Collection ---

export interface AssetCollection {
  assetCollectionId: number;
  name: string;
  description: string | null;
  isArchived: boolean;
  brandId: number;
  assetCount: number;
  createdAt: string;
}

export interface CreateCollectionRequest {
  name: string;
  description?: string | null;
  brandId: number;
  platform?: string | null;
}

export interface UpdateCollectionRequest {
  assetCollectionId: number;
  name: string;
  description?: string | null;
  isArchived?: boolean;
}

// --- Brand Asset ---

export interface BrandAsset {
  brandAssetId: number;
  mediaType: MediaType;
  assetType: AssetType;
  status: AssetStatus;
  originalUrl: string;
  cloudinaryPublicId: string | null;
  mediaPropertiesJson: string | null;
  title: string;
  productName: string | null;
  sku: string | null;
  userNotes: string | null;
  /** Comma-separated tag string from backend */
  tags: string;
  generatedDescription: string | null;
  /** When true, AI content generation uses this asset as a reference image */
  useAsContentRef: boolean;
  brandId: number;
  assetCollectionId: number | null;
  assetCollectionName: string | null;
  userPageTokenId: number | null;
  processingError: string | null;
  createdBySource: CreatedBySource;
  createdAt: string;
}

export interface CreateAssetRequest {
  originalUrl: string;
  mediaType: MediaType;
  assetType: AssetType;
  brandId: number;
  title: string;
  mediaPropertiesJson?: string | null;
  productName?: string | null;
  sku?: string | null;
  userNotes?: string | null;
  assetCollectionId?: number | null;
  userPageTokenId?: number | null;
}

export interface BulkAssetItem {
  originalUrl: string;
  mediaType: MediaType;
  assetType: AssetType;
  title: string;
  mediaPropertiesJson?: string | null;
  productName?: string | null;
}

export interface BulkCreateAssetsRequest {
  brandId: number;
  assetCollectionId?: number | null;
  userPageTokenId?: number | null;
  assets: BulkAssetItem[];
}

export interface UpdateAssetRequest {
  brandAssetId: number;
  title?: string;
  assetType?: AssetType;
  productName?: string | null;
  sku?: string | null;
  userNotes?: string | null;
  assetCollectionId?: number | null;
  userPageTokenId?: number | null;
  useAsContentRef?: boolean;
}

export interface UpdateAssetTagsRequest {
  brandAssetId: number;
  tags: string[];
}

// --- Filters & Pagination ---

export interface AssetFilters {
  brandId: number;
  assetCollectionId?: number | null;
  userPageTokenId?: number | null;
  createdBySource?: CreatedBySource | null;
  status?: AssetStatus | null;
  assetType?: AssetType | null;
  searchTerm?: string;
  pageNumber: number;
  pageSize: number;
}

export interface CollectionFilters {
  brandId: number;
  pageNumber?: number;
  pageSize?: number;
  includeArchived?: boolean;
}

export interface PaginationMeta {
  currentPage: number;
  itemsPerPage: number;
  totalItems: number;
  totalPages: number;
}

export const DEFAULT_PAGINATION: PaginationMeta = {
  currentPage: 1,
  itemsPerPage: 20,
  totalItems: 0,
  totalPages: 0,
};

// --- API Response helpers ---

export interface MutationResponse {
  id?: number;
  isSuccess: boolean;
  message: string;
}

// --- Utility ---

/** Parse the comma-separated tags string into a clean array */
export function parseTags(tagsString: string | null | undefined): string[] {
  if (!tagsString) return [];
  return tagsString
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
}
