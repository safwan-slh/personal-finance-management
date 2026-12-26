import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/prisma", () => ({
  prisma: {},
}));

import { calculateWalletBalance } from "@/server/services/wallet.service";

/**
 * Critical Financial Balance Test Cases from docs/TASKS.md Section 8:
 *
 * Initial Wallet Balance = 10,000
 * 1. Create Income = 5,000        -> Expected Source Balance = 15,000
 * 2. Create Expense = 2,000       -> Expected Source Balance = 13,000
 * 3. Transfer Out = 3,000         -> Expected Source Balance = 10,000
 * 4. Transfer In = 3,000          -> Expected Destination Balance increases by 3,000
 * 5. Delete Expense = 2,000       -> Expected Source Balance = 12,000
 */
describe("Phase 5 Critical Financial Balance Flow", () => {
  it("maintains exact wallet balances across Income, Expense, Transfer, and Deletion", () => {
    const sourceOpening = "10000.00";
    const destOpening = "1500.00";

    // Step 1: Create Income = 5,000
    const afterIncome = calculateWalletBalance({
      openingBalance: sourceOpening,
      totalIncome: "5000.00",
    });
    expect(afterIncome.balance).toBe("15000.00");

    // Step 2: Create Expense = 2,000
    const afterExpense = calculateWalletBalance({
      openingBalance: sourceOpening,
      totalIncome: "5000.00",
      totalExpense: "2000.00",
    });
    expect(afterExpense.balance).toBe("13000.00");

    // Step 3: Transfer Out = 3,000 from Source
    const sourceAfterTransfer = calculateWalletBalance({
      openingBalance: sourceOpening,
      totalIncome: "5000.00",
      totalExpense: "2000.00",
      totalTransferOut: "3000.00",
    });
    expect(sourceAfterTransfer.balance).toBe("10000.00");
    // Transfer must NOT count as Income or Expense
    expect(sourceAfterTransfer.totalIncome).toBe("5000.00");
    expect(sourceAfterTransfer.totalExpense).toBe("2000.00");

    // Step 4: Transfer In = 3,000 to Destination
    const destAfterTransfer = calculateWalletBalance({
      openingBalance: destOpening,
      totalTransferIn: "3000.00",
    });
    expect(destAfterTransfer.balance).toBe("4500.00");
    expect(destAfterTransfer.totalIncome).toBe("0.00");
    expect(destAfterTransfer.totalExpense).toBe("0.00");

    // Step 5: Delete Expense = 2,000 on Source
    const sourceAfterDeleteExpense = calculateWalletBalance({
      openingBalance: sourceOpening,
      totalIncome: "5000.00",
      totalExpense: "0.00",
      totalTransferOut: "3000.00",
    });
    expect(sourceAfterDeleteExpense.balance).toBe("12000.00");

    // Step 6: Reverse Transfer = 3,000 restores both wallets
    const sourceAfterReverseTransfer = calculateWalletBalance({
      openingBalance: sourceOpening,
      totalIncome: "5000.00",
      totalExpense: "0.00",
      totalTransferOut: "0.00",
    });
    const destAfterReverseTransfer = calculateWalletBalance({
      openingBalance: destOpening,
      totalTransferIn: "0.00",
    });
    expect(sourceAfterReverseTransfer.balance).toBe("15000.00");
    expect(destAfterReverseTransfer.balance).toBe("1500.00");
  });
});
