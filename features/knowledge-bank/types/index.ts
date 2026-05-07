export enum KnowledgeSourceType {
  Url = 0,
  Pdf = 1,
  Text = 2,
  Doc = 3,
}

export enum KnowledgeCategory {
  BrandGuideline = 0,
  ProductDescription = 1,
  InternalNote = 2,
  CompetitorInfo = 3,
  TargetAudience = 4,
  General = 5,
}

export enum KnowledgeItemStatus {
  Pending = 0,
  Processing = 1,
  Ready = 2,
  Failed = 3,
}

export interface KnowledgeBankItem {
  knowledgeBankItemId: number;
  sourceType: KnowledgeSourceType;
  category: KnowledgeCategory;
  url: string | null;
  isSinglePage: boolean;
  title: string;
  contentPreview: string | null;
  wordCount: number;
  status: KnowledgeItemStatus;
  processingError: string | null;
  chunkCount: number;
  brandId: number;
  userPageTokenId: number;
  lastProcessedAt: string | null;
  createdAt: string;
}

export interface KnowledgeBankChunk {
  knowledgeBankChunkId: number;
  chunkIndex: number;
  chunkText: string;
  chunkSummary: string;
}

export interface KnowledgeBankFilters {
  brandId: number;
  category?: KnowledgeCategory | null;
  status?: KnowledgeItemStatus | null;
  searchTerm?: string;
  pageNumber: number;
  pageSize: number;
}

export interface CreateKnowledgeItemRequest {
  sourceType: KnowledgeSourceType;
  category: KnowledgeCategory;
  url?: string;
  isSinglePage?: boolean;
  title: string;
  content?: string;
  brandId: number;
  userPageTokenId?: number;
}

export interface UpdateKnowledgeItemRequest {
  knowledgeBankItemId: number;
  title: string;
  content?: string;
  category: KnowledgeCategory;
  userPageTokenId: number;
}

export interface KnowledgeMutationResponse {
  id: number;
  data: string;
  isSuccess: boolean;
  message: string;
}

export interface PaginationMeta {
  currentPage: number;
  itemsPerPage: number;
  totalItems: number;
  totalPages: number;
}

export const DEFAULT_PAGINATION: PaginationMeta = {
  currentPage: 1,
  itemsPerPage: 10,
  totalItems: 0,
  totalPages: 0,
};

export const SOURCE_TYPE_LABELS: Record<KnowledgeSourceType, string> = {
  [KnowledgeSourceType.Url]: "URL",
  [KnowledgeSourceType.Pdf]: "PDF",
  [KnowledgeSourceType.Text]: "Text",
  [KnowledgeSourceType.Doc]: "Document",
};

export const CATEGORY_LABELS: Record<KnowledgeCategory, string> = {
  [KnowledgeCategory.BrandGuideline]: "Brand Guideline",
  [KnowledgeCategory.ProductDescription]: "Product Description",
  [KnowledgeCategory.InternalNote]: "Internal Note",
  [KnowledgeCategory.CompetitorInfo]: "Competitor Info",
  [KnowledgeCategory.TargetAudience]: "Target Audience",
  [KnowledgeCategory.General]: "General",
};

export const STATUS_LABELS: Record<KnowledgeItemStatus, string> = {
  [KnowledgeItemStatus.Pending]: "Pending",
  [KnowledgeItemStatus.Processing]: "Processing",
  [KnowledgeItemStatus.Ready]: "Ready",
  [KnowledgeItemStatus.Failed]: "Failed",
};
