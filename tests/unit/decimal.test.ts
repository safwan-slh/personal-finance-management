import { describe, expect, it } from "vitest";
import {
  addDecimal,
  calculatePercentage,
  compareDecimal,
  formatCurrency,
  formatMoneyString,
  isNonNegativeDecimal,
  isPositiveDecimal,
  subDecimal,
  sumDecimals,
  toDecimal,
} from "@/lib/decimal";

describe("Decimal Utilities", () => {
  it("avoids floating-point drift on 0.1 + 0.2", () => {
    const result = addDecimal("0.1", "0.2");
    expect(formatMoneyString(result)).toBe("0.30");
  });

  it("subtracts and sums accurately", () => {
    expect(formatMoneyString(subDecimal("1500.50", "250.25"))).toBe("1250.25");
    expect(
      formatMoneyString(sumDecimals(["100.10", "200.20", "300.30"]))
    ).toBe("600.60");
  });

  it("validates positive and non-negative values", () => {
    expect(isPositiveDecimal("0.01")).toBe(true);
    expect(isPositiveDecimal("0")).toBe(false);
    expect(isPositiveDecimal("-5")).toBe(false);
    expect(isNonNegativeDecimal("0")).toBe(true);
    expect(isNonNegativeDecimal("-0.01")).toBe(false);
  });

  it("compares decimal values accurately", () => {
    expect(compareDecimal("100.00", "100")).toBe(0);
    expect(compareDecimal("99.99", "100.00")).toBe(-1);
    expect(compareDecimal("100.01", "100.00")).toBe(1);
  });

  it("calculates percentages safely without division by zero", () => {
    expect(calculatePercentage("250", "1000")).toBe("25.00");
    expect(calculatePercentage("250", "0")).toBe("0.00");
    expect(calculatePercentage("-50", "1000")).toBe("0.00");
  });

  it("throws on invalid decimal strings", () => {
    expect(() => toDecimal("not-a-number")).toThrow(/Invalid decimal/);
  });

  it("formats THB currency for display", () => {
    const formatted = formatCurrency("125000.5");
    expect(formatted).toContain("125,000.50");
  });
});
