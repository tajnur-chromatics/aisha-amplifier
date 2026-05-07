import { describe, expect, it } from "vitest";
import { formatCurrency } from "../format";

describe("formatCurrency", () => {
  it("formats positive values", () => {
    expect(formatCurrency(1234.56)).toBe("$1,234.56");
  });

  it("formats whole numbers with two decimal places", () => {
    expect(formatCurrency(1000)).toBe("$1,000.00");
  });

  it("formats zero", () => {
    expect(formatCurrency(0)).toBe("$0.00");
  });

  it("formats negative values", () => {
    expect(formatCurrency(-500)).toBe("-$500.00");
  });

  it("formats small decimal values", () => {
    expect(formatCurrency(0.1)).toBe("$0.10");
  });

  it("formats very large numbers", () => {
    expect(formatCurrency(9_999_999_999.99)).toBe("$9,999,999,999.99");
  });

  it("formats negative decimal values", () => {
    expect(formatCurrency(-0.5)).toBe("-$0.50");
  });

  it("handles NaN gracefully", () => {
    const result = formatCurrency(NaN);
    expect(result).toBe("$NaN");
  });

  it("handles Infinity gracefully", () => {
    const result = formatCurrency(Infinity);
    expect(result).toBe("$∞");
  });

  it("handles -Infinity gracefully", () => {
    const result = formatCurrency(-Infinity);
    expect(result).toBe("-$∞");
  });

  it("truncates excess decimal places", () => {
    expect(formatCurrency(1.2345)).toBe("$1.23");
  });

  it("rounds up on third decimal >= 5", () => {
    expect(formatCurrency(1.235)).toBe("$1.24");
  });
});
