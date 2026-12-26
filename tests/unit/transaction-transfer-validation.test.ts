import { describe, expect, it } from "vitest";
import {
  createTransactionSchema,
  idempotencyKeySchema,
  listTransactionsQuerySchema,
  updateTransactionSchema,
} from "@/lib/validations/transaction";
import {
  createTransferSchema,
  listTransfersQuerySchema,
} from "@/lib/validations/transfer";

const WALLET_1 = "11111111-1111-4111-8111-111111111111";
const WALLET_2 = "22222222-2222-4222-8222-222222222222";
const CAT_1 = "33333333-3333-4333-8333-333333333333";

describe("Transaction validation schemas", () => {
  it("accepts a valid INCOME or EXPENSE transaction and normalizes empty strings to null", () => {
    const parsed = createTransactionSchema.parse({
      type: "EXPENSE",
      amount: "250.50",
      walletId: WALLET_1,
      categoryId: "",
      description: "  อาหารกลางวัน  ",
      note: "",
      transactionDate: "2026-12-25T12:00:00.000Z",
    });

    expect(parsed.type).toBe("EXPENSE");
    expect(parsed.amount).toBe("250.50");
    expect(parsed.categoryId).toBeNull();
    expect(parsed.description).toBe("อาหารกลางวัน");
    expect(parsed.note).toBeNull();
  });

  it("rejects zero or negative amount and unsupported transaction type", () => {
    expect(
      createTransactionSchema.safeParse({
        type: "EXPENSE",
        amount: "0.00",
        walletId: WALLET_1,
        transactionDate: "2026-12-25",
      }).success
    ).toBe(false);

    expect(
      createTransactionSchema.safeParse({
        type: "EXPENSE",
        amount: "-100",
        walletId: WALLET_1,
        transactionDate: "2026-12-25",
      }).success
    ).toBe(false);

    expect(
      createTransactionSchema.safeParse({
        type: "TRANSFER",
        amount: "100.00",
        walletId: WALLET_1,
        transactionDate: "2026-12-25",
      }).success
    ).toBe(false);
  });

  it("blocks changing transaction type via PATCH and rejects empty payloads", () => {
    expect(
      updateTransactionSchema.safeParse({
        type: "INCOME",
        amount: "500.00",
      }).success
    ).toBe(false);

    expect(updateTransactionSchema.safeParse({}).success).toBe(false);

    const validPatch = updateTransactionSchema.parse({
      amount: "300.00",
      categoryId: CAT_1,
    });
    expect(validPatch.amount).toBe("300.00");
    expect(validPatch.categoryId).toBe(CAT_1);
  });

  it("validates listTransactionsQuerySchema date and amount ranges", () => {
    expect(
      listTransactionsQuerySchema.safeParse({
        startDate: "2026-12-31",
        endDate: "2026-12-01",
      }).success
    ).toBe(false);

    expect(
      listTransactionsQuerySchema.safeParse({
        minAmount: "500.00",
        maxAmount: "100.00",
      }).success
    ).toBe(false);

    const parsed = listTransactionsQuerySchema.parse({
      type: "INCOME",
      minAmount: "100.00",
      maxAmount: "5000.00",
      sortBy: "amount",
      sortOrder: "asc",
    });
    expect(parsed.page).toBe(1);
    expect(parsed.limit).toBe(20);
    expect(parsed.sortBy).toBe("amount");
  });

  it("validates idempotencyKeySchema", () => {
    expect(idempotencyKeySchema.safeParse("").success).toBe(false);
    expect(idempotencyKeySchema.safeParse("a".repeat(129)).success).toBe(false);
    expect(idempotencyKeySchema.parse("  key-123  ")).toBe("key-123");
  });
});

describe("Transfer validation schemas", () => {
  it("accepts a valid transfer between two distinct wallets", () => {
    const parsed = createTransferSchema.parse({
      fromWalletId: WALLET_1,
      toWalletId: WALLET_2,
      amount: "3000.00",
      description: "โอนเงินออม",
      transferDate: "2026-12-25",
    });

    expect(parsed.fromWalletId).toBe(WALLET_1);
    expect(parsed.toWalletId).toBe(WALLET_2);
    expect(parsed.amount).toBe("3000.00");
  });

  it("rejects transfers where source and destination wallets are the same", () => {
    const result = createTransferSchema.safeParse({
      fromWalletId: WALLET_1,
      toWalletId: WALLET_1,
      amount: "500.00",
      transferDate: "2026-12-25",
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid date range on listTransfersQuerySchema", () => {
    const result = listTransfersQuerySchema.safeParse({
      startDate: "2026-12-31",
      endDate: "2026-12-01",
    });
    expect(result.success).toBe(false);
  });
});
