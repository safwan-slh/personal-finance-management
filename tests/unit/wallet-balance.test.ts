import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/prisma", () => ({
  prisma: {},
}));

import { calculateWalletBalance } from "@/server/services/wallet.service";

describe("calculateWalletBalance", () => {
  it("computes authoritative balance: Initial + Income - Expense + TransferIn - TransferOut", () => {
    const result = calculateWalletBalance({
      openingBalance: "10000.00",
      totalIncome: "5000.00",
      totalExpense: "2000.00",
      totalTransferIn: "0.00",
      totalTransferOut: "3000.00",
    });

    expect(result).toEqual({
      openingBalance: "10000.00",
      totalIncome: "5000.00",
      totalExpense: "2000.00",
      totalTransferIn: "0.00",
      totalTransferOut: "3000.00",
      balance: "10000.00",
    });
  });

  it("preserves exact decimal precision without floating-point drift", () => {
    const result = calculateWalletBalance({
      openingBalance: "0.10",
      totalIncome: "0.20",
      totalExpense: "0.05",
      totalTransferIn: "100.0050",
      totalTransferOut: "0.0050",
    });

    expect(result.balance).toBe("100.25");
  });

  it("handles negative resulting balance cleanly (e.g., credit card spend)", () => {
    const result = calculateWalletBalance({
      openingBalance: "0.00",
      totalExpense: "1250.75",
    });

    expect(result.balance).toBe("-1250.75");
  });

  it("defaults omitted totals to 0.00", () => {
    const result = calculateWalletBalance({
      openingBalance: "2500",
    });

    expect(result).toEqual({
      openingBalance: "2500.00",
      totalIncome: "0.00",
      totalExpense: "0.00",
      totalTransferIn: "0.00",
      totalTransferOut: "0.00",
      balance: "2500.00",
    });
  });
});
