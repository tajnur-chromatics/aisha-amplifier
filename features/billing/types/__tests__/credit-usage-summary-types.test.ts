import { describe, expect, it } from "vitest";
import {
  OPERATION_GROUP_LABELS,
  OPERATION_GROUPS,
  OperationGroup,
  TRANSACTION_TYPE_LABELS,
  TransactionType,
} from "../credit-usage-summary-types";

describe("credit-usage-summary-types", () => {
  describe("TransactionType enum", () => {
    it("should have correct Credit value", () => {
      expect(TransactionType.Credit).toBe(1);
    });

    it("should have correct Debit value", () => {
      expect(TransactionType.Debit).toBe(2);
    });
  });

  describe("TRANSACTION_TYPE_LABELS", () => {
    it("should have label for Credit", () => {
      expect(TRANSACTION_TYPE_LABELS[TransactionType.Credit]).toBe("Credit");
    });

    it("should have label for Debit", () => {
      expect(TRANSACTION_TYPE_LABELS[TransactionType.Debit]).toBe("Debit");
    });

    it("should have labels for all transaction types", () => {
      const labels = Object.values(TRANSACTION_TYPE_LABELS);
      expect(labels).toContain("Credit");
      expect(labels).toContain("Debit");
    });
  });

  describe("OperationGroup enum", () => {
    it("should have correct Unknown value", () => {
      expect(OperationGroup.Unknown).toBe(0);
    });

    describe("Credit Operations (1xx)", () => {
      it("should have Purchase = 101", () => {
        expect(OperationGroup.Purchase).toBe(101);
      });

      it("should have Gift = 102", () => {
        expect(OperationGroup.Gift).toBe(102);
      });

      it("should have Bonus = 103", () => {
        expect(OperationGroup.Bonus).toBe(103);
      });

      it("should have Refund = 104", () => {
        expect(OperationGroup.Refund).toBe(104);
      });

      it("should have Adjustment = 105", () => {
        expect(OperationGroup.Adjustment).toBe(105);
      });

      it("should have Transfer = 106", () => {
        expect(OperationGroup.Transfer).toBe(106);
      });

      it("should have Compensation = 107", () => {
        expect(OperationGroup.Compensation).toBe(107);
      });

      it("should have Promotion = 108", () => {
        expect(OperationGroup.Promotion).toBe(108);
      });

      it("should have Rollback = 109", () => {
        expect(OperationGroup.Rollback).toBe(109);
      });
    });

    describe("Debit Operations (2xx)", () => {
      it("should have Chat = 201", () => {
        expect(OperationGroup.Chat).toBe(201);
      });

      it("should have Agent = 202", () => {
        expect(OperationGroup.Agent).toBe(202);
      });

      it("should have Content = 203", () => {
        expect(OperationGroup.Content).toBe(203);
      });

      it("should have Image = 204", () => {
        expect(OperationGroup.Image).toBe(204);
      });

      it("should have Video = 205", () => {
        expect(OperationGroup.Video).toBe(205);
      });

      it("should have Analytics = 206", () => {
        expect(OperationGroup.Analytics).toBe(206);
      });

      it("should have BrandPage = 207", () => {
        expect(OperationGroup.BrandPage).toBe(207);
      });

      it("should have Knowledge = 208", () => {
        expect(OperationGroup.Knowledge).toBe(208);
      });

      it("should have Posting = 209", () => {
        expect(OperationGroup.Posting).toBe(209);
      });

      it("should have Comment = 210", () => {
        expect(OperationGroup.Comment).toBe(210);
      });

      it("should have AiSearch = 211", () => {
        expect(OperationGroup.AiSearch).toBe(211);
      });

      it("should have Asset = 212", () => {
        expect(OperationGroup.Asset).toBe(212);
      });

      it("should have Persona = 213", () => {
        expect(OperationGroup.Persona).toBe(213);
      });
    });
  });

  describe("OPERATION_GROUP_LABELS", () => {
    it("should have label for Unknown", () => {
      expect(OPERATION_GROUP_LABELS[OperationGroup.Unknown]).toBe("Unknown");
    });

    it("should have labels for all credit operations", () => {
      expect(OPERATION_GROUP_LABELS[OperationGroup.Purchase]).toBe("Purchase");
      expect(OPERATION_GROUP_LABELS[OperationGroup.Gift]).toBe("Gift");
      expect(OPERATION_GROUP_LABELS[OperationGroup.Bonus]).toBe("Bonus");
      expect(OPERATION_GROUP_LABELS[OperationGroup.Refund]).toBe("Refund");
      expect(OPERATION_GROUP_LABELS[OperationGroup.Adjustment]).toBe("Adjustment");
      expect(OPERATION_GROUP_LABELS[OperationGroup.Transfer]).toBe("Transfer");
      expect(OPERATION_GROUP_LABELS[OperationGroup.Compensation]).toBe("Compensation");
      expect(OPERATION_GROUP_LABELS[OperationGroup.Promotion]).toBe("Promotion");
      expect(OPERATION_GROUP_LABELS[OperationGroup.Rollback]).toBe("Rollback");
    });

    it("should have labels for all debit operations", () => {
      expect(OPERATION_GROUP_LABELS[OperationGroup.Chat]).toBe("Chat");
      expect(OPERATION_GROUP_LABELS[OperationGroup.Agent]).toBe("Agent");
      expect(OPERATION_GROUP_LABELS[OperationGroup.Content]).toBe("Content");
      expect(OPERATION_GROUP_LABELS[OperationGroup.Image]).toBe("Image");
      expect(OPERATION_GROUP_LABELS[OperationGroup.Video]).toBe("Video");
      expect(OPERATION_GROUP_LABELS[OperationGroup.Analytics]).toBe("Analytics");
      expect(OPERATION_GROUP_LABELS[OperationGroup.BrandPage]).toBe("Brand & Page");
      expect(OPERATION_GROUP_LABELS[OperationGroup.Knowledge]).toBe("Knowledge");
      expect(OPERATION_GROUP_LABELS[OperationGroup.Posting]).toBe("Posting");
      expect(OPERATION_GROUP_LABELS[OperationGroup.Comment]).toBe("Comment");
      expect(OPERATION_GROUP_LABELS[OperationGroup.AiSearch]).toBe("AI Search");
      expect(OPERATION_GROUP_LABELS[OperationGroup.Asset]).toBe("Asset");
      expect(OPERATION_GROUP_LABELS[OperationGroup.Persona]).toBe("Persona");
    });

    it("should have labels for all operation groups", () => {
      const labels = Object.values(OPERATION_GROUP_LABELS);
      expect(labels.length).toBe(23); // 1 unknown + 9 credit + 13 debit
    });
  });

  describe("OPERATION_GROUPS", () => {
    it("should have exactly 2 groups", () => {
      expect(OPERATION_GROUPS).toHaveLength(2);
    });

    it("should have Credit Operations group", () => {
      const creditGroup = OPERATION_GROUPS.find(
        (g: { label: string; operations: OperationGroup[] }) => g.label === "Credit Operations",
      );
      expect(creditGroup).toBeDefined();
      expect(creditGroup?.operations).toHaveLength(9);
    });

    it("should have Debit Operations group", () => {
      const debitGroup = OPERATION_GROUPS.find(
        (g: { label: string; operations: OperationGroup[] }) => g.label === "Debit Operations",
      );
      expect(debitGroup).toBeDefined();
      expect(debitGroup?.operations).toHaveLength(13);
    });

    it("should contain all credit operations in Credit Operations group", () => {
      const creditGroup = OPERATION_GROUPS.find(
        (g: { label: string; operations: OperationGroup[] }) => g.label === "Credit Operations",
      );
      expect(creditGroup?.operations).toContain(OperationGroup.Purchase);
      expect(creditGroup?.operations).toContain(OperationGroup.Gift);
      expect(creditGroup?.operations).toContain(OperationGroup.Bonus);
      expect(creditGroup?.operations).toContain(OperationGroup.Refund);
      expect(creditGroup?.operations).toContain(OperationGroup.Adjustment);
      expect(creditGroup?.operations).toContain(OperationGroup.Transfer);
      expect(creditGroup?.operations).toContain(OperationGroup.Compensation);
      expect(creditGroup?.operations).toContain(OperationGroup.Promotion);
      expect(creditGroup?.operations).toContain(OperationGroup.Rollback);
    });

    it("should contain all debit operations in Debit Operations group", () => {
      const debitGroup = OPERATION_GROUPS.find(
        (g: { label: string; operations: OperationGroup[] }) => g.label === "Debit Operations",
      );
      expect(debitGroup?.operations).toContain(OperationGroup.Chat);
      expect(debitGroup?.operations).toContain(OperationGroup.Agent);
      expect(debitGroup?.operations).toContain(OperationGroup.Content);
      expect(debitGroup?.operations).toContain(OperationGroup.Image);
      expect(debitGroup?.operations).toContain(OperationGroup.Video);
      expect(debitGroup?.operations).toContain(OperationGroup.Analytics);
      expect(debitGroup?.operations).toContain(OperationGroup.BrandPage);
      expect(debitGroup?.operations).toContain(OperationGroup.Knowledge);
      expect(debitGroup?.operations).toContain(OperationGroup.Posting);
      expect(debitGroup?.operations).toContain(OperationGroup.Comment);
      expect(debitGroup?.operations).toContain(OperationGroup.AiSearch);
      expect(debitGroup?.operations).toContain(OperationGroup.Asset);
      expect(debitGroup?.operations).toContain(OperationGroup.Persona);
    });

    it("should not have Unknown in any group", () => {
      const allOperations = OPERATION_GROUPS.flatMap(
        (g: { label: string; operations: OperationGroup[] }) => g.operations,
      );
      expect(allOperations).not.toContain(OperationGroup.Unknown);
    });
  });
});
