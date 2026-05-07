// AishaLedger entry from /api/BentoLedger (paginated list)
export interface AishaLedgerEntry {
  bentoLedgerId: number;
  userId: number;
  userEmail: string;
  userName: string;
  ledgerDate: string;
  totalDebit: number;
  totalCredit: number;
  openingBalance: number;
  closingBalance: number;
  debitTransactionCount: number;
  creditTransactionCount: number;
  notes: string;
}

// Summary from /api/BentoLedger/summary?userId={id} (backend endpoint name unchanged)
export interface AishaLedgerSummary {
  totalCredit: number;
  totalDebit: number;
  balance: number;
  totalDebitTransactionCount: number;
  totalCreditTransactionCount: number;
}

// Query parameters for the paginated ledger endpoint
export interface AishaLedgerParams {
  UserId?: number;
  UserName?: string;
  UserEmail?: string;
  StartDate?: string;
  EndDate?: string;
  PageNumber: number;
  PageSize: number;
}

// Pagination metadata returned in response headers
export interface PaginationMetadata {
  currentPage: number;
  itemsPerPage: number;
  totalItems: number;
  totalPages: number;
}

// Minimal user shape matching the /AdminUser response fields
export interface UserFilter {
  userId: number;
  name: string;
  email: string;
}
