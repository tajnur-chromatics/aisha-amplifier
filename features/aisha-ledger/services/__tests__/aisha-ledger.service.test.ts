/**
 * Aisha Ledger Service Tests
 *
 * Why this matters:
 * - parsePaginationHeader returns safe defaults when headers are missing or malformed.
 *   If it crashes instead, every table render breaks with an uncaught error.
 * - getAishaLedger constructs query params from filters. If param casing
 *   (PascalCase) mismatches the backend contract, filters silently do nothing.
 * - getAishaLedgerSummary appends userId conditionally. If undefined is passed
 *   when a user IS selected, the summary shows global data instead of per-user.
 * - Pagination falls back to defaults when the backend omits the header.
 *   If the fallback shape changes, SmartPagination and "total entries" text break.
 */
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/services/api", () => ({
  api: {
    get: vi.fn(),
  },
}));

import type { AishaLedgerEntry, AishaLedgerParams, AishaLedgerSummary } from "@/features/aisha-ledger/types";
import { api } from "@/services/api";
import { getAishaLedger, getAishaLedgerSummary } from "../aisha-ledger.service";

describe("getAishaLedger", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const defaultParams: AishaLedgerParams = {
    PageNumber: 1,
    PageSize: 10,
  };

  const mockEntries: AishaLedgerEntry[] = [
    {
      bentoLedgerId: 1,
      userId: 42,
      userEmail: "test@example.com",
      userName: "Test User",
      ledgerDate: "2026-04-01T00:00:00Z",
      totalDebit: 100,
      totalCredit: 200,
      openingBalance: 500,
      closingBalance: 600,
      debitTransactionCount: 2,
      creditTransactionCount: 3,
      notes: "",
    },
  ];

  it("returns data and parsed pagination on success", async () => {
    vi.mocked(api.get).mockResolvedValue({
      data: mockEntries,
      headers: {
        pagination: JSON.stringify({ currentPage: 1, itemsPerPage: 10, totalItems: 50, totalPages: 5 }),
      },
    });

    const result = await getAishaLedger(defaultParams);
    expect(result.data).toEqual(mockEntries);
    expect(result.pagination).toEqual({ currentPage: 1, itemsPerPage: 10, totalItems: 50, totalPages: 5 });
  });

  it("falls back to defaults when pagination header is missing", async () => {
    vi.mocked(api.get).mockResolvedValue({
      data: mockEntries,
      headers: {},
    });

    const result = await getAishaLedger(defaultParams);
    expect(result.pagination).toEqual({ currentPage: 1, itemsPerPage: 10, totalItems: 0, totalPages: 0 });
  });

  it("falls back to defaults when pagination header is malformed JSON", async () => {
    vi.mocked(api.get).mockResolvedValue({
      data: mockEntries,
      headers: {
        pagination: "not-json",
      },
    });

    // Suppress expected console.error from parsePaginationHeader
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    const result = await getAishaLedger(defaultParams);
    expect(result.pagination).toEqual({ currentPage: 1, itemsPerPage: 10, totalItems: 0, totalPages: 0 });
    expect(consoleSpy).toHaveBeenCalledWith("Failed to parse pagination header");

    consoleSpy.mockRestore();
  });

  it("falls back to defaults when pagination header is a non-string type", async () => {
    vi.mocked(api.get).mockResolvedValue({
      data: mockEntries,
      headers: {
        pagination: 42, // non-string
      },
    });

    const result = await getAishaLedger(defaultParams);
    expect(result.pagination).toEqual({ currentPage: 1, itemsPerPage: 10, totalItems: 0, totalPages: 0 });
  });

  it("appends optional filter params in PascalCase when provided", async () => {
    const params: AishaLedgerParams = {
      ...defaultParams,
      UserId: 42,
      UserName: "John",
      UserEmail: "john@test.com",
      StartDate: "2026-01-01",
      EndDate: "2026-12-31",
    };

    vi.mocked(api.get).mockResolvedValue({
      data: mockEntries,
      headers: {},
    });

    await getAishaLedger(params);

    const calledUrl = vi.mocked(api.get).mock.calls[0][0] as string;
    expect(calledUrl).toContain("UserId=42");
    expect(calledUrl).toContain("UserName=John");
    expect(calledUrl).toContain("UserEmail=john%40test.com");
    expect(calledUrl).toContain("StartDate=2026-01-01");
    expect(calledUrl).toContain("EndDate=2026-12-31");
  });

  it("omits optional filter params when not provided", async () => {
    vi.mocked(api.get).mockResolvedValue({
      data: mockEntries,
      headers: {},
    });

    await getAishaLedger(defaultParams);

    const calledUrl = vi.mocked(api.get).mock.calls[0][0] as string;
    expect(calledUrl).not.toContain("UserId=");
    expect(calledUrl).not.toContain("UserName=");
    expect(calledUrl).not.toContain("UserEmail=");
    expect(calledUrl).not.toContain("StartDate=");
    expect(calledUrl).not.toContain("EndDate=");
  });

  it("always includes PageNumber and PageSize", async () => {
    vi.mocked(api.get).mockResolvedValue({
      data: mockEntries,
      headers: {},
    });

    await getAishaLedger(defaultParams);

    const calledUrl = vi.mocked(api.get).mock.calls[0][0] as string;
    expect(calledUrl).toContain("PageNumber=1");
    expect(calledUrl).toContain("PageSize=10");
  });
});

describe("getAishaLedgerSummary", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const mockSummary: AishaLedgerSummary = {
    totalCredit: 1000,
    totalDebit: 400,
    balance: 600,
    totalDebitTransactionCount: 10,
    totalCreditTransactionCount: 15,
  };

  it("returns summary data when userId is provided", async () => {
    vi.mocked(api.get).mockResolvedValue({
      data: mockSummary,
    });

    const result = await getAishaLedgerSummary(42);
    expect(result).toEqual(mockSummary);

    // Verify userId is passed as a query param
    expect(vi.mocked(api.get).mock.calls[0][1]).toEqual({ params: { userId: 42 } });
  });

  it("returns summary data when userId is undefined (global)", async () => {
    vi.mocked(api.get).mockResolvedValue({
      data: mockSummary,
    });

    const result = await getAishaLedgerSummary(undefined);
    expect(result).toEqual(mockSummary);

    // Verify no userId param when undefined
    expect(vi.mocked(api.get).mock.calls[0][1]).toEqual({ params: {} });
  });

  it("returns summary data when userId is 0 (edge case)", async () => {
    vi.mocked(api.get).mockResolvedValue({
      data: mockSummary,
    });

    const result = await getAishaLedgerSummary(0);
    expect(result).toEqual(mockSummary);

    // userId=0 is truthy !== undefined, so it should be passed
    expect(vi.mocked(api.get).mock.calls[0][1]).toEqual({ params: { userId: 0 } });
  });
});
