import { beforeEach, describe, expect, it, vi } from "vitest";
import { AppError, ErrorCodes } from "@/lib/api-error";

const txFindUniqueMock = vi.fn();
const txCreateMock = vi.fn();
const txUpdateMock = vi.fn();
const transferFindUniqueMock = vi.fn();
const transferCreateMock = vi.fn();
const transferUpdateMock = vi.fn();
const walletFindUniqueMock = vi.fn();
const categoryFindUniqueMock = vi.fn();
const auditLogCreateMock = vi.fn();
const requireSessionMock = vi.fn();

vi.mock("@/lib/prisma", () => {
  const txClient = {
    transaction: {
      findUnique: (...args: unknown[]) => txFindUniqueMock(...args),
      create: (...args: unknown[]) => txCreateMock(...args),
      update: (...args: unknown[]) => txUpdateMock(...args),
    },
    transfer: {
      findUnique: (...args: unknown[]) => transferFindUniqueMock(...args),
      create: (...args: unknown[]) => transferCreateMock(...args),
      update: (...args: unknown[]) => transferUpdateMock(...args),
    },
    wallet: {
      findUnique: (...args: unknown[]) => walletFindUniqueMock(...args),
    },
    category: {
      findUnique: (...args: unknown[]) => categoryFindUniqueMock(...args),
    },
    auditLog: {
      create: (...args: unknown[]) => auditLogCreateMock(...args),
    },
  };

  return {
    prisma: {
      ...txClient,
      $transaction: async <T>(fn: (tx: typeof txClient) => Promise<T>) =>
        fn(txClient),
    },
  };
});

vi.mock("@/server/auth/session", () => ({
  requireSession: () => requireSessionMock(),
}));

import { POST as postTransactionRoute } from "@/app/api/v1/transactions/route";
import { POST as postTransferRoute } from "@/app/api/v1/transfers/route";
import {
  createTransaction,
  deleteTransaction,
  getTransactionById,
} from "@/server/services/transaction.service";
import {
  createTransfer,
  deleteTransfer,
} from "@/server/services/transfer.service";

const USER_A = "11111111-1111-4111-8111-111111111111";
const USER_B = "22222222-2222-4222-8222-222222222222";
const WALLET_A1 = "33333333-3333-4333-8333-333333333333";
const WALLET_A2 = "44444444-4444-4444-8444-444444444444";
const WALLET_B1 = "55555555-5555-4555-8555-555555555555";
const CAT_EXPENSE = "66666666-6666-4666-8666-666666666666";
const TX_ID = "77777777-7777-4777-8777-777777777777";
const TRANSFER_ID = "88888888-8888-4888-8888-888888888888";

function makeTransactionRow(overrides?: Record<string, unknown>) {
  return {
    id: TX_ID,
    userId: USER_A,
    type: "INCOME",
    amount: "5000.00",
    description: "เงินเดือน",
    note: null,
    transactionDate: new Date("2026-12-25T12:00:00.000Z"),
    walletId: WALLET_A1,
    categoryId: null,
    deletedAt: null,
    createdAt: new Date("2026-12-25T12:00:00.000Z"),
    updatedAt: new Date("2026-12-25T12:00:00.000Z"),
    wallet: {
      id: WALLET_A1,
      name: "บัญชีหลัก",
      currency: "THB",
      color: "#166534",
      icon: "landmark",
    },
    category: null,
    ...overrides,
  };
}

function makeTransferRow(overrides?: Record<string, unknown>) {
  return {
    id: TRANSFER_ID,
    userId: USER_A,
    fromWalletId: WALLET_A1,
    toWalletId: WALLET_A2,
    amount: "3000.00",
    description: "โอนออม",
    transferDate: new Date("2026-12-25T12:00:00.000Z"),
    deletedAt: null,
    createdAt: new Date("2026-12-25T12:00:00.000Z"),
    updatedAt: new Date("2026-12-25T12:00:00.000Z"),
    fromWallet: {
      id: WALLET_A1,
      name: "บัญชีหลัก",
      currency: "THB",
      color: "#166534",
      icon: "landmark",
    },
    toWallet: {
      id: WALLET_A2,
      name: "เงินออม",
      currency: "THB",
      color: "#1D4ED8",
      icon: "piggy-bank",
    },
    ...overrides,
  };
}

describe("Transaction service security, validation, and idempotency", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 404 when User A tries to read or delete User B transaction", async () => {
    txFindUniqueMock.mockResolvedValue(makeTransactionRow({ userId: USER_B }));

    await expect(getTransactionById(USER_A, TX_ID)).rejects.toMatchObject({
      code: ErrorCodes.NOT_FOUND,
      statusCode: 404,
    });

    await expect(deleteTransaction(USER_A, TX_ID)).rejects.toMatchObject({
      code: ErrorCodes.NOT_FOUND,
      statusCode: 404,
    });
  });

  it("rejects mismatched category type (EXPENSE category on INCOME transaction)", async () => {
    walletFindUniqueMock.mockResolvedValue({
      id: WALLET_A1,
      userId: USER_A,
      isActive: true,
    });
    categoryFindUniqueMock.mockResolvedValue({
      id: CAT_EXPENSE,
      userId: null,
      type: "EXPENSE",
      isSystem: true,
      isActive: true,
    });

    await expect(
      createTransaction(USER_A, {
        type: "INCOME",
        amount: "1000.00",
        walletId: WALLET_A1,
        categoryId: CAT_EXPENSE,
        description: null,
        note: null,
        transactionDate: "2026-12-25",
      })
    ).rejects.toMatchObject({
      code: ErrorCodes.VALIDATION_ERROR,
      statusCode: 400,
    });
    expect(txCreateMock).not.toHaveBeenCalled();
  });

  it("rejects creating a transaction on an archived wallet (409)", async () => {
    walletFindUniqueMock.mockResolvedValue({
      id: WALLET_A1,
      userId: USER_A,
      isActive: false,
    });

    await expect(
      createTransaction(USER_A, {
        type: "EXPENSE",
        amount: "200.00",
        walletId: WALLET_A1,
        categoryId: null,
        description: null,
        note: null,
        transactionDate: "2026-12-25",
      })
    ).rejects.toMatchObject({
      code: ErrorCodes.CONFLICT,
      statusCode: 409,
    });
  });

  it("replays existing transaction without duplicate creation when Idempotency-Key matches", async () => {
    txFindUniqueMock.mockResolvedValue(makeTransactionRow());

    const result = await createTransaction(
      USER_A,
      {
        type: "INCOME",
        amount: "5000.00",
        walletId: WALLET_A1,
        categoryId: null,
        description: null,
        note: null,
        transactionDate: "2026-12-25",
      },
      { idempotencyKey: "idem-tx-001" }
    );

    expect(result.idempotentReplay).toBe(true);
    expect(result.transaction.id).toBe(TX_ID);
    expect(txCreateMock).not.toHaveBeenCalled();
  });

  it("soft-deletes owned transaction and writes audit log", async () => {
    txFindUniqueMock.mockResolvedValue(makeTransactionRow());
    txUpdateMock.mockResolvedValue(makeTransactionRow({ deletedAt: new Date() }));

    const result = await deleteTransaction(USER_A, TX_ID);

    expect(result).toEqual({ id: TX_ID, deleted: true });
    expect(txUpdateMock).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: TX_ID },
        data: { deletedAt: expect.any(Date) },
      })
    );
    expect(auditLogCreateMock).toHaveBeenCalledTimes(1);
  });
});

describe("Transfer service atomicity, currency, ownership, and idempotency", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("blocks transferring to another user's wallet with 404", async () => {
    walletFindUniqueMock
      .mockResolvedValueOnce({
        id: WALLET_A1,
        userId: USER_A,
        currency: "THB",
        isActive: true,
      })
      .mockResolvedValueOnce({
        id: WALLET_B1,
        userId: USER_B,
        currency: "THB",
        isActive: true,
      });

    await expect(
      createTransfer(USER_A, {
        fromWalletId: WALLET_A1,
        toWalletId: WALLET_B1,
        amount: "1000.00",
        description: null,
        transferDate: "2026-12-25",
      })
    ).rejects.toMatchObject({
      code: ErrorCodes.NOT_FOUND,
      statusCode: 404,
    });
    expect(transferCreateMock).not.toHaveBeenCalled();
  });

  it("blocks cross-currency transfers in MVP (THB -> USD)", async () => {
    walletFindUniqueMock
      .mockResolvedValueOnce({
        id: WALLET_A1,
        userId: USER_A,
        currency: "THB",
        isActive: true,
      })
      .mockResolvedValueOnce({
        id: WALLET_A2,
        userId: USER_A,
        currency: "USD",
        isActive: true,
      });

    await expect(
      createTransfer(USER_A, {
        fromWalletId: WALLET_A1,
        toWalletId: WALLET_A2,
        amount: "1000.00",
        description: null,
        transferDate: "2026-12-25",
      })
    ).rejects.toMatchObject({
      code: ErrorCodes.VALIDATION_ERROR,
      statusCode: 400,
    });
    expect(transferCreateMock).not.toHaveBeenCalled();
  });

  it("replays existing transfer when Idempotency-Key already exists", async () => {
    transferFindUniqueMock.mockResolvedValue(makeTransferRow());

    const result = await createTransfer(
      USER_A,
      {
        fromWalletId: WALLET_A1,
        toWalletId: WALLET_A2,
        amount: "3000.00",
        description: null,
        transferDate: "2026-12-25",
      },
      { idempotencyKey: "idem-tr-001" }
    );

    expect(result.idempotentReplay).toBe(true);
    expect(result.transfer.id).toBe(TRANSFER_ID);
    expect(transferCreateMock).not.toHaveBeenCalled();
  });

  it("creates transfer and audit log atomically, and soft-deletes on reversal", async () => {
    walletFindUniqueMock
      .mockResolvedValueOnce({
        id: WALLET_A1,
        userId: USER_A,
        currency: "THB",
        isActive: true,
      })
      .mockResolvedValueOnce({
        id: WALLET_A2,
        userId: USER_A,
        currency: "THB",
        isActive: true,
      });
    transferCreateMock.mockResolvedValue(makeTransferRow());

    const created = await createTransfer(USER_A, {
      fromWalletId: WALLET_A1,
      toWalletId: WALLET_A2,
      amount: "3000.00",
      description: null,
      transferDate: "2026-12-25",
    });

    expect(created.idempotentReplay).toBe(false);
    expect(created.transfer.amount).toBe("3000.00");
    expect(auditLogCreateMock).toHaveBeenCalledTimes(1);

    transferFindUniqueMock.mockResolvedValue(makeTransferRow());
    transferUpdateMock.mockResolvedValue(
      makeTransferRow({ deletedAt: new Date() })
    );

    const reversed = await deleteTransfer(USER_A, TRANSFER_ID);
    expect(reversed).toEqual({ id: TRANSFER_ID, deleted: true });
    expect(auditLogCreateMock).toHaveBeenCalledTimes(2);
  });
});

describe("Transaction & Transfer API route handlers", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 200 on idempotent replay for POST /api/v1/transactions", async () => {
    requireSessionMock.mockResolvedValue({
      id: USER_A,
      email: "a@example.com",
      role: "USER",
      status: "ACTIVE",
    });
    txFindUniqueMock.mockResolvedValue(makeTransactionRow());

    const res = await postTransactionRoute(
      new Request("http://localhost:3000/api/v1/transactions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": "idem-replay-1",
        },
        body: JSON.stringify({
          type: "INCOME",
          amount: "5000.00",
          walletId: WALLET_A1,
          transactionDate: "2026-12-25",
        }),
      })
    );
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.success).toBe(true);
    expect(json.data.id).toBe(TX_ID);
  });

  it("returns 401 when guest calls POST /api/v1/transfers", async () => {
    requireSessionMock.mockRejectedValue(
      new AppError(ErrorCodes.UNAUTHORIZED, "กรุณาเข้าสู่ระบบก่อนดำเนินการ", 401)
    );

    const res = await postTransferRoute(
      new Request("http://localhost:3000/api/v1/transfers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      })
    );
    const json = await res.json();

    expect(res.status).toBe(401);
    expect(json.error.code).toBe("UNAUTHORIZED");
  });
});
