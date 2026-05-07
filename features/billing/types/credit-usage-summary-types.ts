export enum TransactionType {
  Credit = 1,
  Debit = 2,
}

export const TRANSACTION_TYPE_LABELS: Record<TransactionType, string> = {
  [TransactionType.Credit]: "Credit",
  [TransactionType.Debit]: "Debit",
};

export enum OperationGroup {
  Unknown = 0,

  // Credit Operations (1xx)
  Purchase = 101,
  Gift = 102,
  Bonus = 103,
  Refund = 104,
  Adjustment = 105,
  Transfer = 106,
  Compensation = 107,
  Promotion = 108,
  Rollback = 109,

  // Debit Operations (2xx)
  Chat = 201,
  Agent = 202,
  Content = 203,
  Image = 204,
  Video = 205,
  Analytics = 206,
  BrandPage = 207,
  Knowledge = 208,
  Posting = 209,
  Comment = 210,
  AiSearch = 211,
  Asset = 212,
  Persona = 213,
}

export const OPERATION_GROUP_LABELS: Record<OperationGroup, string> = {
  [OperationGroup.Unknown]: "Unknown",
  [OperationGroup.Purchase]: "Purchase",
  [OperationGroup.Gift]: "Gift",
  [OperationGroup.Bonus]: "Bonus",
  [OperationGroup.Refund]: "Refund",
  [OperationGroup.Adjustment]: "Adjustment",
  [OperationGroup.Transfer]: "Transfer",
  [OperationGroup.Compensation]: "Compensation",
  [OperationGroup.Promotion]: "Promotion",
  [OperationGroup.Rollback]: "Rollback",
  [OperationGroup.Chat]: "Chat",
  [OperationGroup.Agent]: "Agent",
  [OperationGroup.Content]: "Content",
  [OperationGroup.Image]: "Image",
  [OperationGroup.Video]: "Video",
  [OperationGroup.Analytics]: "Analytics",
  [OperationGroup.BrandPage]: "Brand & Page",
  [OperationGroup.Knowledge]: "Knowledge",
  [OperationGroup.Posting]: "Posting",
  [OperationGroup.Comment]: "Comment",
  [OperationGroup.AiSearch]: "AI Search",
  [OperationGroup.Asset]: "Asset",
  [OperationGroup.Persona]: "Persona",
};

// Grouped operations for the filter dropdown
export const OPERATION_GROUPS: { label: string; operations: OperationGroup[] }[] = [
  {
    label: "Credit Operations",
    operations: [
      OperationGroup.Purchase,
      OperationGroup.Gift,
      OperationGroup.Bonus,
      OperationGroup.Refund,
      OperationGroup.Adjustment,
      OperationGroup.Transfer,
      OperationGroup.Compensation,
      OperationGroup.Promotion,
      OperationGroup.Rollback,
    ],
  },
  {
    label: "Debit Operations",
    operations: [
      OperationGroup.Chat,
      OperationGroup.Agent,
      OperationGroup.Content,
      OperationGroup.Image,
      OperationGroup.Video,
      OperationGroup.Analytics,
      OperationGroup.BrandPage,
      OperationGroup.Knowledge,
      OperationGroup.Posting,
      OperationGroup.Comment,
      OperationGroup.AiSearch,
      OperationGroup.Asset,
      OperationGroup.Persona,
    ],
  },
];

export interface CreditUsageSummary {
  brandId: number;
  brandName: string;
  userPageTokenId: number;
  pageName: string;
  date: string;
  transactionType: TransactionType;
  operationGroup: OperationGroup;
  totalCreditUsed: number;
}

export interface CreditUsageSummaryParams {
  UserId?: number;
  BrandId?: number;
  UserPageTokenId?: number;
  TransactionType?: TransactionType;
  OperationGroup?: OperationGroup;
  StartDate?: string;
  EndDate?: string;
  PageNumber?: number;
  PageSize?: number;
}

export interface CreditUsageSummaryPaginationHeader {
  currentPage: number;
  itemsPerPage: number;
  totalItems: number;
  totalPages: number;
}
