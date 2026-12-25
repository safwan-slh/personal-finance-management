import { beforeEach, describe, expect, it, vi } from "vitest";
import { AppError, ErrorCodes } from "@/lib/api-error";

const walletFindUniqueMock = vi.fn();
const categoryFindUniqueMock = vi.fn();
const categoryUpdateMock = vi.fn();
const categoryDeleteMock = vi.fn();
const transactionCountMock = vi.fn();
const budgetCategoryCountMock = vi.fn();
const recurringCountMock = vi.fn();
const billCountMock = vi.fn();
const requireSessionMock = vi.fn();

vi.mock("@/lib/prisma", () => ({
  prisma: {
    wallet: {
      findUnique: (...args: unknown[]) => walletFindUniqueMock(...args),
    },
    category: {
      findUnique: (...args: unknown[]) => categoryFindUniqueMock(...args),
      update: (...args: unknown[]) => categoryUpdateMock(...args),
      delete: (...args: unknown[]) => categoryDeleteMock(...args),
    },
    transaction: {
      count: (...args: unknown[]) => transactionCountMock(...args),
    },
    budgetCategory: {
      count: (...args: unknown[]) => budgetCategoryCountMock(...args),
    },
    recurringTransaction: {
      count: (...args: unknown[]) => recurringCountMock(...args),
    },
    bill: {
      count: (...args: unknown[]) => billCountMock(...args),
    },
  },
}));

vi.mock("@/server/auth/session", () => ({
  requireSession: () => requireSessionMock(),
}));

import { GET as getWalletRoute } from "@/app/api/v1/wallets/[id]/route";
import { GET as listWalletsRoute } from "@/app/api/v1/wallets/route";
import {
  deleteCategory,
  getCategoryById,
  updateCategory,
} from "@/server/services/category.service";
import {
  archiveWallet,
  getWalletBalance,
  getWalletById,
} from "@/server/services/wallet.service";

const USER_A = "11111111-1111-4111-8111-111111111111";
const USER_B = "22222222-2222-4222-8222-222222222222";
const WALLET_ID = "33333333-3333-4333-8333-333333333333";
const CATEGORY_ID = "44444444-4444-4444-8444-444444444444";

describe("Wallet service ownership & IDOR protection", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 404 when User A tries to read, get balance of, or archive User B wallet", async () => {
    walletFindUniqueMock.mockResolvedValue({
      id: WALLET_ID,
      userId: USER_B,
      name: "User B Bank",
      type: "BANK",
      currency: "THB",
      openingBalance: "5000.00",
      color: "#1D4ED8",
      icon: "landmark",
      isDefault: true,
      isActive: true,
      archivedAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    await expect(getWalletById(USER_A, WALLET_ID)).rejects.toMatchObject({
      code: ErrorCodes.NOT_FOUND,
      statusCode: 404,
    });

    await expect(getWalletBalance(USER_A, WALLET_ID)).rejects.toMatchObject({
      code: ErrorCodes.NOT_FOUND,
      statusCode: 404,
    });

    await expect(archiveWallet(USER_A, WALLET_ID)).rejects.toMatchObject({
      code: ErrorCodes.NOT_FOUND,
      statusCode: 404,
    });
  });
});

describe("Category service system protection, IDOR, and safe deletion", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("allows reading system category but blocks updating or deleting it with 403", async () => {
    categoryFindUniqueMock.mockResolvedValue({
      id: CATEGORY_ID,
      userId: null,
      name: "อาหารและเครื่องดื่ม",
      type: "EXPENSE",
      icon: "utensils",
      color: "#DC2626",
      isSystem: true,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const cat = await getCategoryById(USER_A, CATEGORY_ID);
    expect(cat.isSystem).toBe(true);

    await expect(
      updateCategory(USER_A, CATEGORY_ID, { name: "Hacked" })
    ).rejects.toMatchObject({
      code: ErrorCodes.FORBIDDEN,
      statusCode: 403,
    });

    await expect(deleteCategory(USER_A, CATEGORY_ID)).rejects.toMatchObject({
      code: ErrorCodes.FORBIDDEN,
      statusCode: 403,
    });
  });

  it("returns 404 when User A tries to access or delete User B custom category", async () => {
    categoryFindUniqueMock.mockResolvedValue({
      id: CATEGORY_ID,
      userId: USER_B,
      name: "Private Category",
      type: "EXPENSE",
      icon: "tag",
      color: "#DC2626",
      isSystem: false,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    await expect(getCategoryById(USER_A, CATEGORY_ID)).rejects.toMatchObject({
      code: ErrorCodes.NOT_FOUND,
      statusCode: 404,
    });

    await expect(deleteCategory(USER_A, CATEGORY_ID)).rejects.toMatchObject({
      code: ErrorCodes.NOT_FOUND,
      statusCode: 404,
    });
  });

  it("soft-deactivates a custom category that is already referenced by transactions", async () => {
    categoryFindUniqueMock.mockResolvedValue({
      id: CATEGORY_ID,
      userId: USER_A,
      name: "กาแฟ",
      type: "EXPENSE",
      icon: "coffee",
      color: "#EA580C",
      isSystem: false,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    transactionCountMock.mockResolvedValue(3);
    budgetCategoryCountMock.mockResolvedValue(0);
    recurringCountMock.mockResolvedValue(0);
    billCountMock.mockResolvedValue(0);
    categoryUpdateMock.mockResolvedValue({ id: CATEGORY_ID, isActive: false });

    const result = await deleteCategory(USER_A, CATEGORY_ID);

    expect(result).toEqual({
      id: CATEGORY_ID,
      deleted: true,
      mode: "deactivated",
    });
    expect(categoryUpdateMock).toHaveBeenCalledWith({
      where: { id: CATEGORY_ID },
      data: { isActive: false },
    });
    expect(categoryDeleteMock).not.toHaveBeenCalled();
  });

  it("hard-deletes a custom category that has no references", async () => {
    categoryFindUniqueMock.mockResolvedValue({
      id: CATEGORY_ID,
      userId: USER_A,
      name: "Unused",
      type: "INCOME",
      icon: "tag",
      color: "#16A34A",
      isSystem: false,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    transactionCountMock.mockResolvedValue(0);
    budgetCategoryCountMock.mockResolvedValue(0);
    recurringCountMock.mockResolvedValue(0);
    billCountMock.mockResolvedValue(0);
    categoryDeleteMock.mockResolvedValue({ id: CATEGORY_ID });

    const result = await deleteCategory(USER_A, CATEGORY_ID);

    expect(result).toEqual({
      id: CATEGORY_ID,
      deleted: true,
      mode: "deleted",
    });
    expect(categoryDeleteMock).toHaveBeenCalledWith({
      where: { id: CATEGORY_ID },
    });
  });
});

describe("Wallet route handler auth and param validation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 401 when guest calls GET /api/v1/wallets", async () => {
    requireSessionMock.mockRejectedValue(
      new AppError(ErrorCodes.UNAUTHORIZED, "กรุณาเข้าสู่ระบบก่อนดำเนินการ", 401)
    );

    const res = await listWalletsRoute(
      new Request("http://localhost:3000/api/v1/wallets")
    );
    const json = await res.json();

    expect(res.status).toBe(401);
    expect(json.error.code).toBe("UNAUTHORIZED");
  });

  it("returns 400 VALIDATION_ERROR for malformed wallet UUID param", async () => {
    requireSessionMock.mockResolvedValue({
      id: USER_A,
      email: "a@example.com",
      role: "USER",
      status: "ACTIVE",
    });

    const res = await getWalletRoute(
      new Request("http://localhost:3000/api/v1/wallets/not-a-uuid"),
      { params: Promise.resolve({ id: "not-a-uuid" }) }
    );
    const json = await res.json();

    expect(res.status).toBe(400);
    expect(json.error.code).toBe("VALIDATION_ERROR");
  });
});
