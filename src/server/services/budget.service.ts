import { Prisma, type BudgetPeriod } from "@prisma/client";
import { AppError, ErrorCodes } from "@/lib/api-error";
import {
  calculatePercentage,
  formatMoneyString,
  toDecimal,
  ZERO,
} from "@/lib/decimal";
import { prisma } from "@/lib/prisma";
import type {
  CreateBudgetInput,
  ListBudgetsQuery,
  UpdateBudgetInput,
} from "@/lib/validations/budget";
import { withTransaction } from "@/server/db/transaction";
import { assertOwnership } from "@/server/middleware/auth-guard";
import { toBangkokDateKey } from "@/server/services/dashboard.service";
import {
  extractSafeIpAddress,
  type RequestAuditContext,
} from "@/server/services/user.service";

const BANGKOK_OFFSET = "+07:00";

export type BudgetAlertStatus = "NORMAL" | "WARNING" | "EXCEEDED";

export interface BudgetCategoryItemDto {
  id: string;
  name: string;
  icon: string | null;
  color: string | null;
}

export interface BudgetDto {
  id: string;
  name: string;
  amount: string;
  spent: string;
  remaining: string;
  percentageUsed: string;
  period: BudgetPeriod;
  startDate: string;
  endDate: string;
  alertThreshold: number;
  status: BudgetAlertStatus;
  alertTriggered: boolean;
  isActive: boolean;
  currency: string;
  categories: BudgetCategoryItemDto[];
  createdAt: string;
  updatedAt: string;
}

export interface BudgetCategoryBreakdownItemDto {
  categoryId: string | null;
  categoryName: string;
  icon: string | null;
  color: string | null;
  spent: string;
  percentageOfSpent: string;
  transactionCount: number;
}

export interface BudgetMatchingTransactionDto {
  id: string;
  amount: string;
  description: string | null;
  transactionDate: string;
  wallet: {
    id: string;
    name: string;
    currency: string;
  };
  category: {
    id: string;
    name: string;
    icon: string | null;
    color: string | null;
  } | null;
}

export interface BudgetSummaryDto extends BudgetDto {
  daysRemaining: number;
  transactionCount: number;
  categoryBreakdown: BudgetCategoryBreakdownItemDto[];
  recentTransactions: BudgetMatchingTransactionDto[];
}

const BUDGET_SELECT = {
  id: true,
  userId: true,
  name: true,
  amount: true,
  period: true,
  startDate: true,
  endDate: true,
  alertThreshold: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
  categories: {
    select: {
      categoryId: true,
      category: {
        select: {
          id: true,
          name: true,
          icon: true,
          color: true,
        },
      },
    },
  },
} satisfies Prisma.BudgetSelect;

type BudgetRow = Prisma.BudgetGetPayload<{ select: typeof BUDGET_SELECT }>;

export function evaluateBudgetStatus(
  spent: string | Prisma.Decimal,
  budgetAmount: string | Prisma.Decimal,
  alertThreshold: number
): {
  remaining: string;
  percentageUsed: string;
  status: BudgetAlertStatus;
  alertTriggered: boolean;
} {
  const spentDec = toDecimal(spent);
  const amountDec = toDecimal(budgetAmount);
  const remainingDec = amountDec.minus(spentDec);
  const percentageUsed = calculatePercentage(spentDec, amountDec, 2);
  const pctDec = toDecimal(percentageUsed);

  let status: BudgetAlertStatus = "NORMAL";
  if (spentDec.gt(amountDec) || pctDec.gte(100)) {
    status = "EXCEEDED";
  } else if (pctDec.gte(alertThreshold)) {
    status = "WARNING";
  }

  return {
    remaining: formatMoneyString(remainingDec),
    percentageUsed,
    status,
    alertTriggered: status !== "NORMAL",
  };
}

function getBangkokDateRangeUtc(startDateKey: string, endDateKey: string) {
  return {
    gte: new Date(`${startDateKey}T00:00:00.000${BANGKOK_OFFSET}`),
    lte: new Date(`${endDateKey}T23:59:59.999${BANGKOK_OFFSET}`),
  };
}

async function resolveUserCurrency(userId: string): Promise<string> {
  const pref = await prisma.userPreference.findUnique({
    where: { userId },
    select: { currency: true },
  });
  return pref?.currency ?? "THB";
}

async function validateExpenseCategories(
  userId: string,
  categoryIds: string[]
): Promise<void> {
  if (categoryIds.length === 0) {
    return;
  }

  const found = await prisma.category.findMany({
    where: {
      id: { in: categoryIds },
      isActive: true,
      OR: [{ isSystem: true }, { userId }],
    },
    select: {
      id: true,
      type: true,
    },
  });

  if (found.length !== categoryIds.length) {
    throw new AppError(
      ErrorCodes.NOT_FOUND,
      "ไม่พบหมวดหมู่บางรายการหรือไม่มีสิทธิ์ใช้งาน",
      404
    );
  }

  const nonExpense = found.find((cat) => cat.type !== "EXPENSE");
  if (nonExpense) {
    throw new AppError(
      ErrorCodes.VALIDATION_ERROR,
      "งบประมาณสามารถผูกได้เฉพาะหมวดหมู่รายจ่าย (EXPENSE) เท่านั้น",
      400
    );
  }
}

async function computeBudgetSpent(
  userId: string,
  budget: BudgetRow
): Promise<typeof ZERO> {
  const startKey = budget.startDate.toISOString().slice(0, 10);
  const endKey = budget.endDate.toISOString().slice(0, 10);
  const categoryIds = budget.categories.map((bc) => bc.categoryId);

  const agg = await prisma.transaction.aggregate({
    where: {
      userId,
      type: "EXPENSE",
      deletedAt: null,
      ...(categoryIds.length > 0 ? { categoryId: { in: categoryIds } } : {}),
      transactionDate: getBangkokDateRangeUtc(startKey, endKey),
    },
    _sum: { amount: true },
  });

  return agg._sum.amount ? toDecimal(agg._sum.amount) : ZERO;
}

function toBudgetDto(
  row: BudgetRow,
  spent: typeof ZERO,
  currency: string
): BudgetDto {
  const amountDec = toDecimal(row.amount);
  const evaluation = evaluateBudgetStatus(
    formatMoneyString(spent),
    formatMoneyString(amountDec),
    row.alertThreshold
  );

  return {
    id: row.id,
    name: row.name,
    amount: formatMoneyString(amountDec),
    spent: formatMoneyString(spent),
    remaining: evaluation.remaining,
    percentageUsed: evaluation.percentageUsed,
    period: row.period,
    startDate: row.startDate.toISOString().slice(0, 10),
    endDate: row.endDate.toISOString().slice(0, 10),
    alertThreshold: row.alertThreshold,
    status: evaluation.status,
    alertTriggered: evaluation.alertTriggered,
    isActive: row.isActive,
    currency,
    categories: row.categories.map((bc) => ({
      id: bc.category.id,
      name: bc.category.name,
      icon: bc.category.icon,
      color: bc.category.color,
    })),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

async function getOwnedBudgetRow(
  userId: string,
  budgetId: string
): Promise<BudgetRow> {
  const budget = await prisma.budget.findUnique({
    where: { id: budgetId },
    select: BUDGET_SELECT,
  });

  assertOwnership(budget?.userId, userId, "ไม่พบงบประมาณที่ต้องการ");
  return budget!;
}

export async function listBudgets(
  userId: string,
  query: ListBudgetsQuery
): Promise<BudgetDto[]> {
  const where: Prisma.BudgetWhereInput = {
    userId,
    ...(query.includeInactive ? {} : { isActive: true }),
    ...(query.period ? { period: query.period } : {}),
    ...(query.search
      ? {
          name: {
            contains: query.search,
            mode: "insensitive",
          },
        }
      : {}),
  };

  const [rows, currency] = await Promise.all([
    prisma.budget.findMany({
      where,
      select: BUDGET_SELECT,
      orderBy: [{ isActive: "desc" }, { endDate: "desc" }, { createdAt: "desc" }],
    }),
    resolveUserCurrency(userId),
  ]);

  const spentList = await Promise.all(
    rows.map((row) => computeBudgetSpent(userId, row))
  );

  return rows.map((row, idx) =>
    toBudgetDto(row, spentList[idx] ?? ZERO, currency)
  );
}

export async function getBudgetById(
  userId: string,
  budgetId: string
): Promise<BudgetDto> {
  const [row, currency] = await Promise.all([
    getOwnedBudgetRow(userId, budgetId),
    resolveUserCurrency(userId),
  ]);
  const spent = await computeBudgetSpent(userId, row);
  return toBudgetDto(row, spent, currency);
}

export async function getBudgetSummary(
  userId: string,
  budgetId: string
): Promise<BudgetSummaryDto> {
  const [row, currency] = await Promise.all([
    getOwnedBudgetRow(userId, budgetId),
    resolveUserCurrency(userId),
  ]);

  const startKey = row.startDate.toISOString().slice(0, 10);
  const endKey = row.endDate.toISOString().slice(0, 10);
  const categoryIds = row.categories.map((bc) => bc.categoryId);

  const txWhere: Prisma.TransactionWhereInput = {
    userId,
    type: "EXPENSE",
    deletedAt: null,
    ...(categoryIds.length > 0 ? { categoryId: { in: categoryIds } } : {}),
    transactionDate: getBangkokDateRangeUtc(startKey, endKey),
  };

  const [categoryGroups, recentRows, transactionCount] = await Promise.all([
    prisma.transaction.groupBy({
      by: ["categoryId"],
      where: txWhere,
      _sum: { amount: true },
      _count: { _all: true },
    }),
    prisma.transaction.findMany({
      where: txWhere,
      select: {
        id: true,
        amount: true,
        description: true,
        transactionDate: true,
        wallet: {
          select: { id: true, name: true, currency: true },
        },
        category: {
          select: { id: true, name: true, icon: true, color: true },
        },
      },
      orderBy: [{ transactionDate: "desc" }, { createdAt: "desc" }],
      take: 15,
    }),
    prisma.transaction.count({ where: txWhere }),
  ]);

  const groupCategoryIds = categoryGroups
    .map((g) => g.categoryId)
    .filter((id): id is string => id !== null);

  const categoryRows =
    groupCategoryIds.length > 0
      ? await prisma.category.findMany({
          where: { id: { in: groupCategoryIds } },
          select: { id: true, name: true, icon: true, color: true },
        })
      : [];

  const categoryMap = new Map(categoryRows.map((c) => [c.id, c]));

  let totalSpent = ZERO;
  const rawBreakdown = categoryGroups.map((group) => {
    const spentDec = group._sum.amount ? toDecimal(group._sum.amount) : ZERO;
    totalSpent = totalSpent.plus(spentDec);
    const cat = group.categoryId ? categoryMap.get(group.categoryId) : null;
    return {
      categoryId: group.categoryId,
      categoryName: cat?.name ?? "ไม่ระบุหมวดหมู่",
      icon: cat?.icon ?? null,
      color: cat?.color ?? null,
      spentDec,
      transactionCount: group._count._all,
    };
  });

  rawBreakdown.sort((a, b) => b.spentDec.comparedTo(a.spentDec));

  const categoryBreakdown: BudgetCategoryBreakdownItemDto[] = rawBreakdown.map(
    (item) => ({
      categoryId: item.categoryId,
      categoryName: item.categoryName,
      icon: item.icon,
      color: item.color,
      spent: formatMoneyString(item.spentDec),
      percentageOfSpent: calculatePercentage(item.spentDec, totalSpent, 2),
      transactionCount: item.transactionCount,
    })
  );

  const todayKey = toBangkokDateKey(new Date());
  const todayMs = Date.parse(`${todayKey}T00:00:00.000Z`);
  const endMs = Date.parse(`${endKey}T00:00:00.000Z`);
  const daysRemaining = Math.max(
    0,
    Math.ceil((endMs - todayMs) / (24 * 60 * 60 * 1000))
  );

  const dto = toBudgetDto(row, totalSpent, currency);

  return {
    ...dto,
    daysRemaining,
    transactionCount,
    categoryBreakdown,
    recentTransactions: recentRows.map((txn) => ({
      id: txn.id,
      amount: formatMoneyString(txn.amount),
      description: txn.description,
      transactionDate: txn.transactionDate.toISOString(),
      wallet: txn.wallet,
      category: txn.category,
    })),
  };
}

export async function createBudget(
  userId: string,
  input: CreateBudgetInput,
  auditContext?: RequestAuditContext
): Promise<BudgetDto> {
  await validateExpenseCategories(userId, input.categoryIds);

  const [created, currency] = await Promise.all([
    withTransaction(async (tx) => {
      const budget = await tx.budget.create({
        data: {
          userId,
          name: input.name,
          amount: new Prisma.Decimal(input.amount),
          period: input.period,
          startDate: new Date(`${input.startDate}T00:00:00.000Z`),
          endDate: new Date(`${input.endDate}T00:00:00.000Z`),
          alertThreshold: input.alertThreshold,
          isActive: input.isActive,
          ...(input.categoryIds.length > 0
            ? {
                categories: {
                  create: input.categoryIds.map((categoryId) => ({
                    categoryId,
                  })),
                },
              }
            : {}),
        },
        select: BUDGET_SELECT,
      });

      await tx.auditLog.create({
        data: {
          userId,
          action: "BUDGET_CREATED",
          entityType: "BUDGET",
          entityId: budget.id,
          metadata: {
            name: budget.name,
            period: budget.period,
            categoryCount: input.categoryIds.length,
          },
          ipAddress: extractSafeIpAddress(auditContext?.ipAddress),
          userAgent: auditContext?.userAgent ?? null,
        },
      });

      return budget;
    }),
    resolveUserCurrency(userId),
  ]);

  const spent = await computeBudgetSpent(userId, created);
  return toBudgetDto(created, spent, currency);
}

export async function updateBudget(
  userId: string,
  budgetId: string,
  input: UpdateBudgetInput,
  auditContext?: RequestAuditContext
): Promise<BudgetDto> {
  const existing = await getOwnedBudgetRow(userId, budgetId);

  const effectiveStart =
    input.startDate ?? existing.startDate.toISOString().slice(0, 10);
  const effectiveEnd =
    input.endDate ?? existing.endDate.toISOString().slice(0, 10);
  if (effectiveStart > effectiveEnd) {
    throw new AppError(
      ErrorCodes.VALIDATION_ERROR,
      "วันที่สิ้นสุดต้องไม่น้อยกว่าวันที่เริ่มต้น",
      400
    );
  }

  if (input.categoryIds !== undefined) {
    await validateExpenseCategories(userId, input.categoryIds);
  }

  const [updated, currency] = await Promise.all([
    withTransaction(async (tx) => {
      const data: Prisma.BudgetUpdateInput = {};
      if (input.name !== undefined) data.name = input.name;
      if (input.amount !== undefined) {
        data.amount = new Prisma.Decimal(input.amount);
      }
      if (input.period !== undefined) data.period = input.period;
      if (input.startDate !== undefined) {
        data.startDate = new Date(`${input.startDate}T00:00:00.000Z`);
      }
      if (input.endDate !== undefined) {
        data.endDate = new Date(`${input.endDate}T00:00:00.000Z`);
      }
      if (input.alertThreshold !== undefined) {
        data.alertThreshold = input.alertThreshold;
      }
      if (input.isActive !== undefined) data.isActive = input.isActive;

      if (input.categoryIds !== undefined) {
        await tx.budgetCategory.deleteMany({
          where: { budgetId },
        });
        if (input.categoryIds.length > 0) {
          await tx.budgetCategory.createMany({
            data: input.categoryIds.map((categoryId) => ({
              budgetId,
              categoryId,
            })),
          });
        }
      }

      const budget = await tx.budget.update({
        where: { id: budgetId },
        data,
        select: BUDGET_SELECT,
      });

      await tx.auditLog.create({
        data: {
          userId,
          action: "BUDGET_UPDATED",
          entityType: "BUDGET",
          entityId: budget.id,
          metadata: {
            updatedFields: Object.keys(input),
          },
          ipAddress: extractSafeIpAddress(auditContext?.ipAddress),
          userAgent: auditContext?.userAgent ?? null,
        },
      });

      return budget;
    }),
    resolveUserCurrency(userId),
  ]);

  const spent = await computeBudgetSpent(userId, updated);
  return toBudgetDto(updated, spent, currency);
}

export async function deleteBudget(
  userId: string,
  budgetId: string,
  auditContext?: RequestAuditContext
): Promise<{ id: string; deleted: true }> {
  const existing = await getOwnedBudgetRow(userId, budgetId);

  await withTransaction(async (tx) => {
    await tx.budget.delete({
      where: { id: budgetId },
    });

    await tx.auditLog.create({
      data: {
        userId,
        action: "BUDGET_DELETED",
        entityType: "BUDGET",
        entityId: budgetId,
        metadata: { name: existing.name },
        ipAddress: extractSafeIpAddress(auditContext?.ipAddress),
        userAgent: auditContext?.userAgent ?? null,
      },
    });
  });

  return { id: budgetId, deleted: true };
}
