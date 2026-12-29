import { beforeEach, describe, expect, it, vi } from "vitest";
import { AppError, ErrorCodes } from "@/lib/api-error";

const budgetFindUniqueMock = vi.fn();
const budgetCreateMock = vi.fn();
const budgetDeleteMock = vi.fn();
const categoryFindManyMock = vi.fn();
const transactionAggregateMock = vi.fn();
const userPreferenceFindUniqueMock = vi.fn();
const savingsGoalFindUniqueMock = vi.fn();
const savingsGoalFindUniqueOrThrowMock = vi.fn();
const savingsGoalUpdateMock = vi.fn();
const savingsGoalDeleteMock = vi.fn();
const savingsContributionGroupByMock = vi.fn();
const savingsContributionCreateMock = vi.fn();
const savingsContributionFindUniqueMock = vi.fn();
const savingsContributionDeleteMock = vi.fn();
const walletFindUniqueMock = vi.fn();
const auditLogCreateMock = vi.fn();

vi.mock("@/lib/prisma", () => {
  const txClient = {
    budget: {
      findUnique: (...args: unknown[]) => budgetFindUniqueMock(...args),
      create: (...args: unknown[]) => budgetCreateMock(...args),
      delete: (...args: unknown[]) => budgetDeleteMock(...args),
    },
    category: {
      findMany: (...args: unknown[]) => categoryFindManyMock(...args),
    },
    transaction: {
      aggregate: (...args: unknown[]) => transactionAggregateMock(...args),
    },
    userPreference: {
      findUnique: (...args: unknown[]) => userPreferenceFindUniqueMock(...args),
    },
    savingsGoal: {
      findUnique: (...args: unknown[]) => savingsGoalFindUniqueMock(...args),
      findUniqueOrThrow: (...args: unknown[]) =>
        savingsGoalFindUniqueOrThrowMock(...args),
      update: (...args: unknown[]) => savingsGoalUpdateMock(...args),
      delete: (...args: unknown[]) => savingsGoalDeleteMock(...args),
    },
    savingsContribution: {
      groupBy: (...args: unknown[]) => savingsContributionGroupByMock(...args),
      create: (...args: unknown[]) => savingsContributionCreateMock(...args),
      findUnique: (...args: unknown[]) =>
        savingsContributionFindUniqueMock(...args),
      delete: (...args: unknown[]) => savingsContributionDeleteMock(...args),
    },
    wallet: {
      findUnique: (...args: unknown[]) => walletFindUniqueMock(...args),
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

import {
  createBudget,
  evaluateBudgetStatus,
  getBudgetById,
} from "@/server/services/budget.service";
import {
  calculateSavingsProgress,
  createSavingsContribution,
  deleteSavingsContribution,
  deleteSavingsGoal,
} from "@/server/services/savings.service";

const USER_A = "11111111-1111-4111-8111-111111111111";
const USER_B = "22222222-2222-4222-8222-222222222222";
const BUDGET_1 = "33333333-3333-4333-8333-333333333333";
const CAT_INCOME = "44444444-4444-4444-8444-444444444444";
const GOAL_1 = "55555555-5555-4555-8555-555555555555";
const WALLET_1 = "66666666-6666-4666-8666-666666666666";
const CONTRIB_1 = "77777777-7777-4777-8777-777777777777";

function makeGoalRow(overrides?: Record<string, unknown>) {
  return {
    id: GOAL_1,
    userId: USER_A,
    name: "เงินสำรองฉุกเฉิน",
    targetAmount: "10000.00",
    currency: "THB",
    targetDate: null,
    status: "ACTIVE",
    description: null,
    createdAt: new Date("2026-12-01T00:00:00.000Z"),
    updatedAt: new Date("2026-12-01T00:00:00.000Z"),
    _count: { contributions: 0 },
    ...overrides,
  };
}

describe("Budget Service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    userPreferenceFindUniqueMock.mockResolvedValue({ currency: "THB" });
  });

  it("evaluates NORMAL, WARNING, and EXCEEDED statuses accurately", () => {
    expect(evaluateBudgetStatus("500.00", "1000.00", 80)).toMatchObject({
      remaining: "500.00",
      percentageUsed: "50.00",
      status: "NORMAL",
      alertTriggered: false,
    });
    expect(evaluateBudgetStatus("800.00", "1000.00", 80)).toMatchObject({
      remaining: "200.00",
      percentageUsed: "80.00",
      status: "WARNING",
      alertTriggered: true,
    });
    expect(evaluateBudgetStatus("1250.00", "1000.00", 80)).toMatchObject({
      remaining: "-250.00",
      percentageUsed: "125.00",
      status: "EXCEEDED",
      alertTriggered: true,
    });
  });

  it("rejects attaching an INCOME category to a budget", async () => {
    categoryFindManyMock.mockResolvedValue([
      { id: CAT_INCOME, type: "INCOME" },
    ]);

    await expect(
      createBudget(USER_A, {
        name: "งบผิดประเภท",
        amount: "5000.00",
        period: "MONTHLY",
        startDate: "2026-12-01",
        endDate: "2026-12-31",
        categoryIds: [CAT_INCOME],
        alertThreshold: 80,
        isActive: true,
      })
    ).rejects.toMatchObject({
      code: ErrorCodes.VALIDATION_ERROR,
      statusCode: 400,
    } satisfies Partial<AppError>);
  });

  it("prevents IDOR when accessing another user's budget", async () => {
    budgetFindUniqueMock.mockResolvedValue({
      id: BUDGET_1,
      userId: USER_B,
    });

    await expect(getBudgetById(USER_A, BUDGET_1)).rejects.toMatchObject({
      code: ErrorCodes.NOT_FOUND,
      statusCode: 404,
    } satisfies Partial<AppError>);
  });
});

describe("Savings Service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("calculates savings progress accurately with Decimal", () => {
    expect(
      calculateSavingsProgress("4500.50", "500.25", "10000.00")
    ).toEqual({
      currentAmount: "4000.25",
      remainingAmount: "5999.75",
      percentage: "40.00",
      isCompleted: false,
    });
  });

  it("rejects withdrawal exceeding current saved amount", async () => {
    savingsGoalFindUniqueMock.mockResolvedValue(makeGoalRow());
    walletFindUniqueMock.mockResolvedValue({
      id: WALLET_1,
      userId: USER_A,
      isActive: true,
      currency: "THB",
    });
    savingsContributionGroupByMock.mockResolvedValue([
      { savingsGoalId: GOAL_1, type: "CONTRIBUTION", _sum: { amount: "500.00" } },
    ]);

    await expect(
      createSavingsContribution(USER_A, GOAL_1, {
        walletId: WALLET_1,
        type: "WITHDRAWAL",
        amount: "1000.00",
        movementDate: "2026-12-29T12:00:00+07:00",
        note: null,
      })
    ).rejects.toMatchObject({
      code: ErrorCodes.VALIDATION_ERROR,
      statusCode: 400,
    } satisfies Partial<AppError>);
  });

  it("auto-completes goal on contribution reaching target and reverts to ACTIVE on reversal", async () => {
    savingsGoalFindUniqueMock.mockResolvedValue(makeGoalRow());
    walletFindUniqueMock.mockResolvedValue({
      id: WALLET_1,
      userId: USER_A,
      isActive: true,
      currency: "THB",
    });
    savingsContributionGroupByMock.mockResolvedValueOnce([
      { savingsGoalId: GOAL_1, type: "CONTRIBUTION", _sum: { amount: "8000.00" } },
    ]);
    savingsContributionCreateMock.mockResolvedValue({
      id: CONTRIB_1,
      savingsGoalId: GOAL_1,
      walletId: WALLET_1,
      type: "CONTRIBUTION",
      amount: "2000.00",
      note: "ปิดยอด",
      movementDate: new Date("2026-12-29T05:00:00.000Z"),
      createdAt: new Date("2026-12-29T05:00:00.000Z"),
      wallet: { id: WALLET_1, name: "บัญชีหลัก", currency: "THB", icon: "landmark" },
    });
    savingsGoalUpdateMock.mockResolvedValueOnce(
      makeGoalRow({ status: "COMPLETED", _count: { contributions: 2 } })
    );

    const created = await createSavingsContribution(USER_A, GOAL_1, {
      walletId: WALLET_1,
      type: "CONTRIBUTION",
      amount: "2000.00",
      movementDate: "2026-12-29T12:00:00+07:00",
      note: "ปิดยอด",
    });

    expect(created.goal.status).toBe("COMPLETED");
    expect(created.goal.currentAmount).toBe("10000.00");

    // Reversing the 2000 contribution reverts goal back to ACTIVE (8000 / 10000)
    savingsGoalFindUniqueMock.mockResolvedValueOnce(
      makeGoalRow({ status: "COMPLETED", _count: { contributions: 2 } })
    );
    savingsContributionFindUniqueMock.mockResolvedValueOnce({
      id: CONTRIB_1,
      savingsGoalId: GOAL_1,
      type: "CONTRIBUTION",
      amount: "2000.00",
    });
    savingsContributionGroupByMock.mockResolvedValueOnce([
      { savingsGoalId: GOAL_1, type: "CONTRIBUTION", _sum: { amount: "10000.00" } },
    ]);
    savingsGoalUpdateMock.mockResolvedValueOnce(
      makeGoalRow({ status: "ACTIVE", _count: { contributions: 1 } })
    );

    const reversed = await deleteSavingsContribution(USER_A, GOAL_1, CONTRIB_1);
    expect(reversed.goal.status).toBe("ACTIVE");
    expect(reversed.goal.currentAmount).toBe("8000.00");
  });

  it("cancels goal instead of hard-deleting when contributions exist", async () => {
    savingsGoalFindUniqueMock.mockResolvedValue(
      makeGoalRow({ _count: { contributions: 3 } })
    );

    const res = await deleteSavingsGoal(USER_A, GOAL_1);
    expect(res).toEqual({ id: GOAL_1, deleted: false, cancelled: true });
    expect(savingsGoalUpdateMock).toHaveBeenCalledWith({
      where: { id: GOAL_1 },
      data: { status: "CANCELLED" },
    });
    expect(savingsGoalDeleteMock).not.toHaveBeenCalled();
  });
});
