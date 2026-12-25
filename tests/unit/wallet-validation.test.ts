import { describe, expect, it } from "vitest";
import {
  createWalletSchema,
  listWalletsQuerySchema,
  listWalletTransactionsQuerySchema,
  updateWalletSchema,
} from "@/lib/validations/wallet";

describe("Wallet validation schemas", () => {
  it("accepts valid createWallet payload and applies defaults", () => {
    const parsed = createWalletSchema.parse({
      name: "บัญชีออมทรัพย์",
      type: "BANK",
    });

    expect(parsed).toEqual({
      name: "บัญชีออมทรัพย์",
      type: "BANK",
      currency: "THB",
      openingBalance: "0.00",
    });
  });

  it("accepts full createWallet payload with decimal openingBalance, hex color, and icon", () => {
    const parsed = createWalletSchema.parse({
      name: "  กระเป๋าเงินสด  ",
      type: "CASH",
      currency: "thb",
      openingBalance: "10000.50",
      color: "#166534",
      icon: "banknote",
      isDefault: true,
    });

    expect(parsed.name).toBe("กระเป๋าเงินสด");
    expect(parsed.currency).toBe("THB");
    expect(parsed.openingBalance).toBe("10000.50");
    expect(parsed.isDefault).toBe(true);
  });

  it("rejects negative openingBalance and invalid wallet type", () => {
    expect(() =>
      createWalletSchema.parse({
        name: "Invalid",
        type: "CASH",
        openingBalance: "-50.00",
      })
    ).toThrow();

    expect(() =>
      createWalletSchema.parse({
        name: "Invalid",
        type: "CRYPTO",
      })
    ).toThrow();
  });

  it("rejects unknown fields in strict mode (prevents userId injection)", () => {
    expect(() =>
      createWalletSchema.parse({
        name: "My Wallet",
        type: "CASH",
        userId: "11111111-1111-4111-8111-111111111111",
      })
    ).toThrow();
  });

  it("rejects empty updateWallet payload and invalid hex color", () => {
    expect(() => updateWalletSchema.parse({})).toThrow();
    expect(() => updateWalletSchema.parse({ color: "red" })).toThrow();

    const valid = updateWalletSchema.parse({
      name: "กระเป๋าใหม่",
      isActive: false,
    });
    expect(valid.name).toBe("กระเป๋าใหม่");
    expect(valid.isActive).toBe(false);
  });

  it("parses listWallets and listWalletTransactions query params", () => {
    const listQuery = listWalletsQuerySchema.parse({
      includeInactive: "true",
      type: "E_WALLET",
    });
    expect(listQuery.includeInactive).toBe(true);
    expect(listQuery.type).toBe("E_WALLET");

    const txQuery = listWalletTransactionsQuerySchema.parse({
      page: "2",
      limit: "25",
      type: "EXPENSE",
      from: "2026-12-01",
    });
    expect(txQuery.page).toBe(2);
    expect(txQuery.limit).toBe(25);
    expect(txQuery.type).toBe("EXPENSE");
  });
});
