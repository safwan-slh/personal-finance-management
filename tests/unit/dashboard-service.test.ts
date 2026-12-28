import { beforeEach, describe, expect, it, vi } from "vitest";
import { AppError, ErrorCodes } from "@/lib/api-error";

const walletFindUniqueMock = vi.fn();
const walletFindManyMock = vi.fn();
const userPreferenceFindUniqueMock = vi.fn();
const transactionGroupByMock = vi.fn();
const transactionFindManyMock = vi.fn();
const transactionAggregateMock = vi.fn();
const transferGroupByMock = vi.fn();
const categoryFindManyMock = vi.fn();
const budgetFindManyMock = vi.fn();
const budgetCountMock = vi.fn();
const savingsGoalFindManyMock = vi.fn();
const savingsGoalCountMock = vi.fn();
const savingsContributionGroupByMock = vi.fn();

vi.mock("@/lib/prisma", () => ({
  prisma: {
    wallet: {
      findUnique: (...args: unknown[]) => walletFindUniqueMock(...args),
      findMany: (...args: unknown[]) => walletFindManyMock(...args),
    },
    userPreference: {
      findUnique: (...args: unknown[]) => userPreferenceFindUniqueMock(...args),
    },
    transaction: {
      groupBy: (...args: unknown[]) => transactionGroupByMock(...args),
      findMany: (...args: unknown[]) => transactionFindManyMock(...args),
      aggregate: (...args: unknown[]) => transactionAggregateMock(...args),
    },
    transfer: {
      groupBy: (...args: unknown[]) => transferGroupByMock(...args),
    },
    category: {
      findMany: (...args: unknown[]) => categoryFindManyMock(...args),
    },
    budget: {
      findMany: (...args: unknown[]) => budgetFindManyMock(...args),
      count: (...args: unknown[]) => budgetCountMock(...args),
    },
    savingsGoal: {
      findMany: (...args: unknown[]) => savingsGoalFindManyMock(...args),
      count: (...args: unknown[]) => savingsGoalCountMock(...args),
    },
    savingsContribution: {
      groupBy: (...args: unknown[]) => savingsContributionGroupByMock(...args),
    },
  },
}));

import {
  getBudgetOverview,
  getDashboardCashFlow,
  getDashboardSummary,
  getExpenseBreakdown,
  getSavingsOverview,
  resolveBangkokDateRange,
} from "@/server/services/dashboard.service";

const USER_A = "11111111-1111-4111-8111-111111111111";
const USER_B = "22222222-2222-4222-8222-222222222222";
const WALLET_1 = "33333333-3333-4333-8333-333333333333";
const WALLET_2 = "44444444-4444-4444-8444-444444444444";
const CAT_FOOD = "55555555-5555-4555-8555-555555555555";
const CAT_TRAVEL = "66666666-6666-4666-8666-666666666666";

describe("Dashboard Service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    userPreferenceFindUniqueMock.mockResolvedValue({ currency: "THB" });
  });

  it("resolves default and custom date ranges in Asia/Bangkok timezone", () => {
    const defaultRange = resolveBangkokDateRange(
      undefined,
      undefined,
      new Date("2028-02-15T10:00:00.000Z")
    );
    expect(defaultRange.startDate).toBe("2028-02-01");
    expect(defaultRange.endDate).toBe("2028-02-29"); // leap year
    expect(defaultRange.dayCount).toBe(29);

    const customRange = resolveBangkokDateRange("2026-12-01", "2026-12-31");
    expect(customRange.startUtc.toISOString()).toBe("2026-11-30T17:00:00.000Z");
    expect(customRange.endUtc.toISOString()).toBe("2026-12-31T16:59:59.999Z");
    expect(customRange.dayCount).toBe(31);
  });

  it("computes total balance with transfers while keeping transfers out of income/expense", async () => {
    walletFindManyMock.mockResolvedValue([
      {
        id: WALLET_1,
        name: "บัญชีหลัก",
        type: "BANK",
        currency: "THB",
        openingBalance: "10000.00",
        color: "#1D4ED8",
        icon: "landmark",
        isDefault: true,
      },
      {
        id: WALLET_2,
        name: "เงินสด",
        type: "CASH",
        currency: "THB",
        openingBalance: "2000.00",
        color: "#166534",
        icon: "banknote",
        isDefault: false,
      },
    ]);

    // First call: period summary groupBy; Second call: all-time per-wallet groupBy
    transactionGroupByMock
      .mockResolvedValueOnce([
        { type: "INCOME", _sum: { amount: "5000.50" } },
        { type: "EXPENSE", _sum: { amount: "1200.25" } },
      ])
      .mockResolvedValueOnce([
        { walletId: WALLET_1, type: "INCOME", _sum: { amount: "5000.50" } },
        { walletId: WALLET_1, type: "EXPENSE", _sum: { amount: "1200.25" } },
      ]);

    // Transfers: 3000 moved from WALLET_1 -> WALLET_2 (net total balance unchanged!)
    transferGroupByMock
      .mockResolvedValueOnce([{ toWalletId: WALLET_2, _sum: { amount: "3000.00" } }])
      .mockResolvedValueOnce([{ fromWalletId: WALLET_1, _sum: { amount: "3000.00" } }]);

    const summary = await getDashboardSummary(USER_A, {
      startDate: "2026-12-01",
      endDate: "2026-12-31",
      walletId: undefined,
    });

    // Wallet 1: 10000 + 5000.50 - 1200.25 - 3000 = 10800.25
    // Wallet 2: 2000 + 3000 = 5000.00
    // Total Balance = 15800.25
    expect(summary.totalBalance).toBe("15800.25");
    expect(summary.totalIncome).toBe("5000.50");
    expect(summary.totalExpense).toBe("1200.25");
    expect(summary.netCashFlow).toBe("3800.25");
    expect(summary.activeWalletCount).toBe(2);
    expect(summary.wallets[0]?.balance).toBe("10800.25");
    expect(summary.wallets[1]?.balance).toBe("5000.00");
  });

  it("blocks IDOR when requesting summary for another user's wallet", async () => {
    walletFindUniqueMock.mockResolvedValue({
      id: WALLET_1,
      userId: USER_B,
    });

    await expect(
      getDashboardSummary(USER_A, {
        startDate: "2026-12-01",
        endDate: "2026-12-31",
        walletId: WALLET_1,
      })
    ).rejects.toMatchObject({
      code: ErrorCodes.NOT_FOUND,
      statusCode: 404,
    } satisfies Partial<AppError>);
  });

  it("groups cash flow in Asia/Bangkok timezone and auto-selects monthly granularity for long ranges", async () => {
    // 2026-12-01T18:30:00Z is 2026-12-02 01:30 +07:00 (next day in Bangkok!)
    transactionFindManyMock.mockResolvedValueOnce([
      {
        type: "INCOME",
        amount: "1000.00",
        transactionDate: new Date("2026-12-01T18:30:00.000Z"),
      },
      {
        type: "EXPENSE",
        amount: "250.50",
        transactionDate: new Date("2026-12-02T05:00:00.000Z"),
      },
    ]);

    const daily = await getDashboardCashFlow(USER_A, {
      startDate: "2026-12-01",
      endDate: "2026-12-03",
      walletId: undefined,
    });

    expect(daily.granularity).toBe("day");
    expect(daily.points).toHaveLength(3);
    expect(daily.points[0]).toMatchObject({
      key: "2026-12-01",
      income: "0.00",
      expense: "0.00",
    });
    expect(daily.points[1]).toMatchObject({
      key: "2026-12-02",
      income: "1000.00",
      expense: "250.50",
      net: "749.50",
    });

    transactionFindManyMock.mockResolvedValueOnce([]);
    const yearly = await getDashboardCashFlow(USER_A, {
      startDate: "2026-01-01",
      endDate: "2026-12-31",
      walletId: undefined,
    });
    expect(yearly.granularity).toBe("month");
    expect(yearly.points).toHaveLength(12);
  });

  it("computes expense breakdown percentages and condenses tail categories past limit", async () => {
    transactionGroupByMock.mockResolvedValue([
      { categoryId: CAT_FOOD, _sum: { amount: "600.00" }, _count: { _all: 3 } },
      { categoryId: CAT_TRAVEL, _sum: { amount: "300.00" }, _count: { _all: 2 } },
      { categoryId: null, _sum: { amount: "100.00" }, _count: { _all: 1 } },
    ]);
    categoryFindManyMock.mockResolvedValue([
      { id: CAT_FOOD, name: "อาหาร", color: "#16A34A", icon: "utensils" },
      { id: CAT_TRAVEL, name: "เดินทาง", color: "#0284C7", icon: "car" },
    ]);

    const breakdown = await getExpenseBreakdown(USER_A, {
      startDate: "2026-12-01",
      endDate: "2026-12-31",
      walletId: undefined,
      limit: 2,
    });

    expect(breakdown.totalExpense).toBe("1000.00");
    expect(breakdown.items).toHaveLength(2);
    expect(breakdown.items[0]).toMatchObject({
      categoryName: "อาหาร",
      amount: "600.00",
      percentage: "60.00",
    });
    expect(breakdown.items[1]).toMatchObject({
      categoryName: "หมวดหมู่อื่นๆ",
      amount: "400.00",
      percentage: "40.00",
      transactionCount: 3,
    });
  });

  it("computes budget health statuses (NORMAL, WARNING, EXCEEDED)", async () => {
    budgetFindManyMock.mockResolvedValue([
      {
        id: "b1",
        name: "งบอาหาร",
        amount: "1000.00",
        period: "MONTHLY",
        startDate: new Date("2026-12-01T00:00:00.000Z"),
        endDate: new Date("2026-12-31T00:00:00.000Z"),
        alertThreshold: 80,
        categories: [{ categoryId: CAT_FOOD }],
      },
      {
        id: "b2",
        name: "งบเดินทาง",
        amount: "500.00",
        period: "MONTHLY",
        startDate: new Date("2026-12-01T00:00:00.000Z"),
        endDate: new Date("2026-12-31T00:00:00.000Z"),
        alertThreshold: 80,
        categories: [{ categoryId: CAT_TRAVEL }],
      },
    ]);
    budgetCountMock.mockResolvedValue(2);
    transactionAggregateMock
      .mockResolvedValueOnce({ _sum: { amount: "850.00" } }) // 85% -> WARNING
      .mockResolvedValueOnce({ _sum: { amount: "600.00" } }); // 120% -> EXCEEDED

    const overview = await getBudgetOverview(USER_A, {
      startDate: "2026-12-01",
      endDate: "2026-12-31",
      limit: 5,
    });

    expect(overview.totalBudget).toBe("1500.00");
    expect(overview.totalSpent).toBe("1450.00");
    expect(overview.items[0]?.status).toBe("WARNING");
    expect(overview.items[1]?.status).toBe("EXCEEDED");
    expect(overview.items[1]?.remaining).toBe("-100.00");
  });

  it("computes net savings contributions minus withdrawals", async () => {
    savingsGoalFindManyMock.mockResolvedValue([
      {
        id: "g1",
        name: "กองทุนฉุกเฉิน",
        targetAmount: "10000.00",
        currency: "THB",
        targetDate: new Date("2027-12-31T00:00:00.000Z"),
        status: "ACTIVE",
      },
    ]);
    savingsGoalCountMock.mockResolvedValue(1);
    savingsContributionGroupByMock.mockResolvedValue([
      { savingsGoalId: "g1", type: "CONTRIBUTION", _sum: { amount: "4500.00" } },
      { savingsGoalId: "g1", type: "WITHDRAWAL", _sum: { amount: "500.00" } },
    ]);

    const savings = await getSavingsOverview(USER_A, { limit: 5 });
    expect(savings.totalCurrentAmount).toBe("4000.00");
    expect(savings.totalTargetAmount).toBe("10000.00");
    expect(savings.overallPercentage).toBe("40.00");
    expect(savings.items[0]?.remainingAmount).toBe("6000.00");
  });
});
