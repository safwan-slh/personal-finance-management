import { beforeEach, describe, expect, it, vi } from "vitest";
import { AppError, ErrorCodes } from "@/lib/api-error";

const walletFindUniqueMock = vi.fn();
const categoryFindUniqueMock = vi.fn();
const categoryFindManyMock = vi.fn();
const userPreferenceFindUniqueMock = vi.fn();
const transactionGroupByMock = vi.fn();
const transactionFindManyMock = vi.fn();

vi.mock("@/lib/prisma", () => ({
  prisma: {
    wallet: {
      findUnique: (...args: unknown[]) => walletFindUniqueMock(...args),
    },
    category: {
      findUnique: (...args: unknown[]) => categoryFindUniqueMock(...args),
      findMany: (...args: unknown[]) => categoryFindManyMock(...args),
    },
    userPreference: {
      findUnique: (...args: unknown[]) => userPreferenceFindUniqueMock(...args),
    },
    transaction: {
      groupBy: (...args: unknown[]) => transactionGroupByMock(...args),
      findMany: (...args: unknown[]) => transactionFindManyMock(...args),
    },
  },
}));

import {
  analyticsCashFlowQuerySchema,
  analyticsCategoryBreakdownQuerySchema,
  analyticsIncomeExpenseQuerySchema,
  analyticsOverviewQuerySchema,
  analyticsTrendsQuerySchema,
} from "@/lib/validations/analytics";
import {
  getAnalyticsCashFlow,
  getAnalyticsOverview,
  getAnalyticsTrends,
  getExpensesByCategory,
  getIncomeByCategory,
  getIncomeExpenseComparison,
  resolveAnalyticsDateRange,
  resolvePreviousDateRange,
} from "@/server/services/analytics.service";

const USER_A = "11111111-1111-4111-8111-111111111111";
const USER_B = "22222222-2222-4222-8222-222222222222";
const WALLET_1 = "33333333-3333-4333-8333-333333333333";
const CAT_FOOD = "55555555-5555-4555-8555-555555555555";
const CAT_TRAVEL = "66666666-6666-4666-8666-666666666666";
const CAT_SALARY = "77777777-7777-4777-8777-777777777777";

describe("Analytics Service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    userPreferenceFindUniqueMock.mockResolvedValue({
      currency: "THB",
      timezone: "Asia/Bangkok",
    });
  });

  it("resolves year shorthand and previous period date ranges accurately", () => {
    const yearRange = resolveAnalyticsDateRange({ year: 2026 });
    expect(yearRange.startDate).toBe("2026-01-01");
    expect(yearRange.endDate).toBe("2026-12-31");
    expect(yearRange.startUtc.toISOString()).toBe("2025-12-31T17:00:00.000Z");
    expect(yearRange.endUtc.toISOString()).toBe("2026-12-31T16:59:59.999Z");

    const decRange = resolveAnalyticsDateRange({
      startDate: "2026-12-01",
      endDate: "2026-12-31",
    });
    const prevMonth = resolvePreviousDateRange(decRange);
    expect(prevMonth.startDate).toBe("2026-11-01");
    expect(prevMonth.endDate).toBe("2026-11-30");

    const customRange = resolveAnalyticsDateRange({
      startDate: "2026-12-10",
      endDate: "2026-12-19",
    });
    const prevCustom = resolvePreviousDateRange(customRange);
    expect(prevCustom.startDate).toBe("2026-11-30");
    expect(prevCustom.endDate).toBe("2026-12-09");
    expect(prevCustom.dayCount).toBe(10);
  });

  it("computes overview metrics with Decimal precision, currency scoping, and comparison", async () => {
    transactionGroupByMock
      .mockResolvedValueOnce([
        { type: "INCOME", _sum: { amount: "50000.50" }, _count: { _all: 2 } },
        { type: "EXPENSE", _sum: { amount: "15000.25" }, _count: { _all: 8 } },
      ])
      .mockResolvedValueOnce([
        { type: "INCOME", _sum: { amount: "40000.00" } },
        { type: "EXPENSE", _sum: { amount: "20000.00" } },
      ]);

    const result = await getAnalyticsOverview(
      USER_A,
      analyticsOverviewQuerySchema.parse({
        startDate: "2026-12-01",
        endDate: "2026-12-10",
      })
    );

    expect(result.currency).toBe("THB");
    expect(result.timezone).toBe("Asia/Bangkok");
    expect(result.totalIncome).toBe("50000.50");
    expect(result.totalExpense).toBe("15000.25");
    expect(result.netCashFlow).toBe("35000.25");
    expect(result.savingsRate).toBe("70.00");
    expect(result.averageDailyIncome).toBe("5000.05");
    expect(result.averageDailyExpense).toBe("1500.03");
    expect(result.transactionCount).toBe(10);
    expect(result.comparison.income.changePercent).toBe("25.00");
    expect(result.comparison.expense.changePercent).toBe("-25.00");

    expect(transactionGroupByMock).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          userId: USER_A,
          deletedAt: null,
          wallet: { currency: "THB" },
        }),
      })
    );
  });

  it("computes monthly income-expense and cumulative cash flow across Bangkok timezone", async () => {
    transactionFindManyMock.mockResolvedValue([
      {
        type: "INCOME",
        amount: "25000.00",
        // 2026-01-01 00:30+07:00
        transactionDate: new Date("2025-12-31T17:30:00.000Z"),
      },
      {
        type: "EXPENSE",
        amount: "12000.50",
        transactionDate: new Date("2026-01-15T10:00:00.000Z"),
      },
      {
        type: "INCOME",
        amount: "28000.00",
        transactionDate: new Date("2026-02-01T05:00:00.000Z"),
      },
      {
        type: "EXPENSE",
        amount: "30000.00",
        transactionDate: new Date("2026-02-20T05:00:00.000Z"),
      },
    ]);

    const comparison = await getIncomeExpenseComparison(
      USER_A,
      analyticsIncomeExpenseQuerySchema.parse({
        period: "MONTHLY",
        startDate: "2026-01-01",
        endDate: "2026-02-28",
      })
    );

    expect(comparison.items).toHaveLength(2);
    expect(comparison.items[0]).toMatchObject({
      key: "2026-01",
      income: "25000.00",
      expense: "12000.50",
      net: "12999.50",
    });
    expect(comparison.items[1]).toMatchObject({
      key: "2026-02",
      income: "28000.00",
      expense: "30000.00",
      net: "-2000.00",
    });

    const cashFlow = await getAnalyticsCashFlow(
      USER_A,
      analyticsCashFlowQuerySchema.parse({
        period: "MONTHLY",
        startDate: "2026-01-01",
        endDate: "2026-02-28",
      })
    );

    expect(cashFlow.points[0]?.cumulativeNet).toBe("12999.50");
    expect(cashFlow.points[1]?.cumulativeNet).toBe("10999.50");
  });

  it("computes category breakdowns for expense and income with descending sort", async () => {
    transactionGroupByMock.mockResolvedValueOnce([
      { categoryId: CAT_TRAVEL, _sum: { amount: "1000.00" }, _count: { _all: 2 } },
      { categoryId: CAT_FOOD, _sum: { amount: "3000.00" }, _count: { _all: 5 } },
    ]);
    categoryFindManyMock.mockResolvedValueOnce([
      { id: CAT_FOOD, name: "อาหาร", color: "#ef4444", icon: "utensils" },
      { id: CAT_TRAVEL, name: "เดินทาง", color: "#3b82f6", icon: "car" },
    ]);

    const expenses = await getExpensesByCategory(
      USER_A,
      analyticsCategoryBreakdownQuerySchema.parse({
        startDate: "2026-12-01",
        endDate: "2026-12-31",
        limit: 12,
      })
    );

    expect(expenses.totalAmount).toBe("4000.00");
    expect(expenses.items[0]).toMatchObject({
      categoryName: "อาหาร",
      amount: "3000.00",
      percentage: "75.00",
    });
    expect(expenses.items[1]).toMatchObject({
      categoryName: "เดินทาง",
      amount: "1000.00",
      percentage: "25.00",
    });

    transactionGroupByMock.mockResolvedValueOnce([
      { categoryId: CAT_SALARY, _sum: { amount: "50000.00" }, _count: { _all: 1 } },
    ]);
    categoryFindManyMock.mockResolvedValueOnce([
      { id: CAT_SALARY, name: "เงินเดือน", color: "#16a34a", icon: "briefcase" },
    ]);

    const income = await getIncomeByCategory(
      USER_A,
      analyticsCategoryBreakdownQuerySchema.parse({
        startDate: "2026-12-01",
        endDate: "2026-12-31",
        limit: 12,
      })
    );
    expect(income.type).toBe("INCOME");
    expect(income.items[0]?.percentage).toBe("100.00");
  });

  it("computes trends with top expense category changes", async () => {
    transactionGroupByMock
      .mockResolvedValueOnce([
        { type: "INCOME", _sum: { amount: "40000.00" } },
        { type: "EXPENSE", _sum: { amount: "18000.00" } },
      ])
      .mockResolvedValueOnce([
        { type: "INCOME", _sum: { amount: "40000.00" } },
        { type: "EXPENSE", _sum: { amount: "12000.00" } },
      ])
      .mockResolvedValueOnce([
        { categoryId: CAT_FOOD, _sum: { amount: "10000.00" } },
        { categoryId: CAT_TRAVEL, _sum: { amount: "8000.00" } },
      ])
      .mockResolvedValueOnce([
        { categoryId: CAT_FOOD, _sum: { amount: "5000.00" } },
        { categoryId: CAT_TRAVEL, _sum: { amount: "7000.00" } },
      ]);

    categoryFindManyMock.mockResolvedValueOnce([
      { id: CAT_FOOD, name: "อาหาร", color: "#ef4444", icon: "utensils" },
      { id: CAT_TRAVEL, name: "เดินทาง", color: "#3b82f6", icon: "car" },
    ]);

    const trends = await getAnalyticsTrends(
      USER_A,
      analyticsTrendsQuerySchema.parse({
        startDate: "2026-12-01",
        endDate: "2026-12-31",
        limit: 5,
      })
    );

    expect(trends.savingsRate.current).toBe("55.00");
    expect(trends.savingsRate.previous).toBe("70.00");
    expect(trends.savingsRate.changePoints).toBe("-15.00");
    expect(trends.topExpenseChanges[0]).toMatchObject({
      categoryName: "อาหาร",
      changeAmount: "5000.00",
      changePercent: "100.00",
    });
  });

  it("blocks IDOR by returning 404 for foreign wallet or foreign private category", async () => {
    walletFindUniqueMock.mockResolvedValueOnce({
      id: WALLET_1,
      userId: USER_B,
      currency: "THB",
    });

    await expect(
      getAnalyticsOverview(
        USER_A,
        analyticsOverviewQuerySchema.parse({ walletId: WALLET_1 })
      )
    ).rejects.toMatchObject({
      code: ErrorCodes.NOT_FOUND,
      statusCode: 404,
    } satisfies Partial<AppError>);

    categoryFindUniqueMock.mockResolvedValueOnce({
      id: CAT_FOOD,
      userId: USER_B,
      isSystem: false,
    });

    await expect(
      getAnalyticsOverview(
        USER_A,
        analyticsOverviewQuerySchema.parse({ categoryId: CAT_FOOD })
      )
    ).rejects.toMatchObject({
      code: ErrorCodes.NOT_FOUND,
      statusCode: 404,
    } satisfies Partial<AppError>);
  });
});
