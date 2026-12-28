import {
  type BudgetPeriod,
  type SavingsGoalStatus,
  type TransactionType,
  type WalletType,
} from "@prisma/client";
import {
  calculatePercentage,
  formatMoneyString,
  toDecimal,
  ZERO,
  type DecimalInput,
} from "@/lib/decimal";
import { prisma } from "@/lib/prisma";
import type {
  DashboardBudgetOverviewQuery,
  DashboardCashFlowQuery,
  DashboardExpenseBreakdownQuery,
  DashboardGranularity,
  DashboardRecentTransactionsQuery,
  DashboardSavingsOverviewQuery,
  DashboardSummaryQuery,
} from "@/lib/validations/dashboard";
import { assertOwnership } from "@/server/middleware/auth-guard";
import { calculateWalletBalance } from "@/server/services/wallet.service";

const BANGKOK_TIMEZONE = "Asia/Bangkok";
const BANGKOK_OFFSET = "+07:00";
const DATE_ONLY_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const THAI_SHORT_MONTHS = [
  "ม.ค.",
  "ก.พ.",
  "มี.ค.",
  "เม.ย.",
  "พ.ค.",
  "มิ.ย.",
  "ก.ค.",
  "ส.ค.",
  "ก.ย.",
  "ต.ค.",
  "พ.ย.",
  "ธ.ค.",
] as const;

export interface DashboardPeriod {
  startDate: string;
  endDate: string;
}

export interface ResolvedDateRange {
  startDate: string;
  endDate: string;
  startUtc: Date;
  endUtc: Date;
  dayCount: number;
}

export interface DashboardWalletSummaryItem {
  id: string;
  name: string;
  type: WalletType;
  currency: string;
  balance: string;
  color: string | null;
  icon: string | null;
  isDefault: boolean;
}

export interface DashboardSummaryDto {
  totalBalance: string;
  totalIncome: string;
  totalExpense: string;
  netCashFlow: string;
  currency: string;
  activeWalletCount: number;
  wallets: DashboardWalletSummaryItem[];
  period: DashboardPeriod;
}

export interface DashboardCashFlowPointDto {
  key: string;
  label: string;
  income: string;
  expense: string;
  net: string;
}

export interface DashboardCashFlowDto {
  granularity: DashboardGranularity;
  currency: string;
  period: DashboardPeriod;
  totals: {
    income: string;
    expense: string;
    net: string;
  };
  points: DashboardCashFlowPointDto[];
}

export interface DashboardRecentTransactionDto {
  id: string;
  type: TransactionType;
  amount: string;
  description: string | null;
  note: string | null;
  transactionDate: string;
  createdAt: string;
  wallet: {
    id: string;
    name: string;
    type: WalletType;
    currency: string;
    color: string | null;
    icon: string | null;
  };
  category: {
    id: string;
    name: string;
    color: string | null;
    icon: string | null;
  } | null;
}

export interface DashboardExpenseBreakdownItemDto {
  categoryId: string | null;
  categoryName: string;
  color: string | null;
  icon: string | null;
  amount: string;
  percentage: string;
  transactionCount: number;
}

export interface DashboardExpenseBreakdownDto {
  totalExpense: string;
  currency: string;
  period: DashboardPeriod;
  items: DashboardExpenseBreakdownItemDto[];
}

export type BudgetHealthStatus = "NORMAL" | "WARNING" | "EXCEEDED";

export interface DashboardBudgetOverviewItemDto {
  id: string;
  name: string;
  period: BudgetPeriod;
  startDate: string;
  endDate: string;
  amount: string;
  spent: string;
  remaining: string;
  percentageUsed: string;
  alertThreshold: number;
  status: BudgetHealthStatus;
  categoryCount: number;
}

export interface DashboardBudgetOverviewDto {
  totalBudget: string;
  totalSpent: string;
  totalRemaining: string;
  overallPercentageUsed: string;
  activeCount: number;
  currency: string;
  period: DashboardPeriod;
  items: DashboardBudgetOverviewItemDto[];
}

export interface DashboardSavingsOverviewItemDto {
  id: string;
  name: string;
  currency: string;
  targetAmount: string;
  currentAmount: string;
  remainingAmount: string;
  percentage: string;
  targetDate: string | null;
  status: SavingsGoalStatus;
}

export interface DashboardSavingsOverviewDto {
  totalTargetAmount: string;
  totalCurrentAmount: string;
  overallPercentage: string;
  activeCount: number;
  currency: string;
  items: DashboardSavingsOverviewItemDto[];
}

/**
 * Format a Date as YYYY-MM-DD in Asia/Bangkok timezone.
 */
export function toBangkokDateKey(date: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: BANGKOK_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

/**
 * Format a Date as YYYY-MM in Asia/Bangkok timezone.
 */
export function toBangkokMonthKey(date: Date): string {
  return toBangkokDateKey(date).slice(0, 7);
}

function getLastDayOfMonth(year: number, monthIndexZeroBased: number): number {
  return new Date(Date.UTC(year, monthIndexZeroBased + 1, 0)).getUTCDate();
}

function parseDateBoundary(
  value: string,
  boundary: "start" | "end"
): { dateKey: string; utcDate: Date } {
  if (DATE_ONLY_REGEX.test(value)) {
    const suffix =
      boundary === "start" ? "T00:00:00.000" : "T23:59:59.999";
    return {
      dateKey: value,
      utcDate: new Date(`${value}${suffix}${BANGKOK_OFFSET}`),
    };
  }
  const parsed = new Date(value);
  return {
    dateKey: toBangkokDateKey(parsed),
    utcDate: parsed,
  };
}

/**
 * Resolve dashboard start/end date range in Asia/Bangkok timezone.
 * Defaults to the current calendar month in Asia/Bangkok when omitted.
 */
export function resolveBangkokDateRange(
  startDate?: string,
  endDate?: string,
  now: Date = new Date()
): ResolvedDateRange {
  const todayKey = toBangkokDateKey(now);
  const [yearStr, monthStr] = todayKey.split("-");
  const year = Number(yearStr);
  const month = Number(monthStr);
  const lastDay = String(getLastDayOfMonth(year, month - 1)).padStart(2, "0");

  const defaultStartKey = `${yearStr}-${monthStr}-01`;
  const defaultEndKey = `${yearStr}-${monthStr}-${lastDay}`;

  const resolvedStart = parseDateBoundary(
    startDate ?? defaultStartKey,
    "start"
  );
  const resolvedEnd = parseDateBoundary(endDate ?? defaultEndKey, "end");

  const startDayMs = Date.parse(`${resolvedStart.dateKey}T00:00:00.000Z`);
  const endDayMs = Date.parse(`${resolvedEnd.dateKey}T00:00:00.000Z`);
  const dayCount = Math.max(
    1,
    Math.floor((endDayMs - startDayMs) / (24 * 60 * 60 * 1000)) + 1
  );

  return {
    startDate: resolvedStart.dateKey,
    endDate: resolvedEnd.dateKey,
    startUtc: resolvedStart.utcDate,
    endUtc: resolvedEnd.utcDate,
    dayCount,
  };
}

function formatThaiDayLabel(dateKey: string): string {
  const [, monthStr, dayStr] = dateKey.split("-");
  const monthIndex = Number(monthStr) - 1;
  const day = Number(dayStr);
  return `${day} ${THAI_SHORT_MONTHS[monthIndex] ?? monthStr}`;
}

function formatThaiMonthLabel(monthKey: string): string {
  const [yearStr, monthStr] = monthKey.split("-");
  const monthIndex = Number(monthStr) - 1;
  const shortYear = String(Number(yearStr) + 543).slice(-2);
  return `${THAI_SHORT_MONTHS[monthIndex] ?? monthStr} ${shortYear}`;
}

function generateBucketKeys(
  startDateKey: string,
  endDateKey: string,
  granularity: DashboardGranularity
): Array<{ key: string; label: string }> {
  const buckets: Array<{ key: string; label: string }> = [];

  if (granularity === "day") {
    const cursor = new Date(`${startDateKey}T00:00:00.000Z`);
    const end = new Date(`${endDateKey}T00:00:00.000Z`);
    while (cursor.getTime() <= end.getTime()) {
      const key = cursor.toISOString().slice(0, 10);
      buckets.push({ key, label: formatThaiDayLabel(key) });
      cursor.setUTCDate(cursor.getUTCDate() + 1);
    }
    return buckets;
  }

  const [startYear, startMonth] = startDateKey.split("-").map(Number);
  const [endYear, endMonth] = endDateKey.split("-").map(Number);
  let y = startYear;
  let m = startMonth;

  while (y < endYear || (y === endYear && m <= endMonth)) {
    const key = `${String(y).padStart(4, "0")}-${String(m).padStart(2, "0")}`;
    buckets.push({ key, label: formatThaiMonthLabel(key) });
    m += 1;
    if (m > 12) {
      m = 1;
      y += 1;
    }
  }

  return buckets;
}

async function resolveUserCurrency(userId: string): Promise<string> {
  const preference = await prisma.userPreference.findUnique({
    where: { userId },
    select: { currency: true },
  });
  return preference?.currency ?? "THB";
}

async function assertOwnedWalletIfProvided(
  userId: string,
  walletId?: string
): Promise<void> {
  if (!walletId) {
    return;
  }
  const wallet = await prisma.wallet.findUnique({
    where: { id: walletId },
    select: { id: true, userId: true },
  });
  assertOwnership(wallet?.userId, userId, "ไม่พบกระเป๋าเงินที่ต้องการ");
}

export async function getDashboardSummary(
  userId: string,
  query: DashboardSummaryQuery
): Promise<DashboardSummaryDto> {
  await assertOwnedWalletIfProvided(userId, query.walletId);

  const range = resolveBangkokDateRange(query.startDate, query.endDate);

  const [wallets, userCurrency, periodTxGroups] = await Promise.all([
    prisma.wallet.findMany({
      where: {
        userId,
        isActive: true,
        ...(query.walletId ? { id: query.walletId } : {}),
      },
      select: {
        id: true,
        name: true,
        type: true,
        currency: true,
        openingBalance: true,
        color: true,
        icon: true,
        isDefault: true,
      },
      orderBy: [{ isDefault: "desc" }, { createdAt: "asc" }],
    }),
    resolveUserCurrency(userId),
    prisma.transaction.groupBy({
      by: ["type"],
      where: {
        userId,
        deletedAt: null,
        ...(query.walletId ? { walletId: query.walletId } : {}),
        transactionDate: {
          gte: range.startUtc,
          lte: range.endUtc,
        },
      },
      _sum: { amount: true },
    }),
  ]);

  const walletIds = wallets.map((w) => w.id);

  const [allTxGroups, transferInGroups, transferOutGroups] =
    walletIds.length > 0
      ? await Promise.all([
          prisma.transaction.groupBy({
            by: ["walletId", "type"],
            where: {
              userId,
              walletId: { in: walletIds },
              deletedAt: null,
            },
            _sum: { amount: true },
          }),
          prisma.transfer.groupBy({
            by: ["toWalletId"],
            where: {
              userId,
              toWalletId: { in: walletIds },
              deletedAt: null,
            },
            _sum: { amount: true },
          }),
          prisma.transfer.groupBy({
            by: ["fromWalletId"],
            where: {
              userId,
              fromWalletId: { in: walletIds },
              deletedAt: null,
            },
            _sum: { amount: true },
          }),
        ])
      : [[], [], []];

  const walletIncomeMap = new Map<string, DecimalInput>();
  const walletExpenseMap = new Map<string, DecimalInput>();
  for (const row of allTxGroups) {
    const sum = row._sum.amount ?? ZERO;
    if (row.type === "INCOME") {
      walletIncomeMap.set(row.walletId, sum);
    } else if (row.type === "EXPENSE") {
      walletExpenseMap.set(row.walletId, sum);
    }
  }

  const transferInMap = new Map<string, DecimalInput>();
  for (const row of transferInGroups) {
    transferInMap.set(row.toWalletId, row._sum.amount ?? ZERO);
  }

  const transferOutMap = new Map<string, DecimalInput>();
  for (const row of transferOutGroups) {
    transferOutMap.set(row.fromWalletId, row._sum.amount ?? ZERO);
  }

  let totalBalance = ZERO;
  const walletSummaries: DashboardWalletSummaryItem[] = wallets.map((wallet) => {
    const breakdown = calculateWalletBalance({
      openingBalance: wallet.openingBalance,
      totalIncome: walletIncomeMap.get(wallet.id) ?? ZERO,
      totalExpense: walletExpenseMap.get(wallet.id) ?? ZERO,
      totalTransferIn: transferInMap.get(wallet.id) ?? ZERO,
      totalTransferOut: transferOutMap.get(wallet.id) ?? ZERO,
    });
    totalBalance = totalBalance.plus(toDecimal(breakdown.balance));
    return {
      id: wallet.id,
      name: wallet.name,
      type: wallet.type,
      currency: wallet.currency,
      balance: breakdown.balance,
      color: wallet.color,
      icon: wallet.icon,
      isDefault: wallet.isDefault,
    };
  });

  let totalIncome = ZERO;
  let totalExpense = ZERO;
  for (const row of periodTxGroups) {
    const sum = row._sum.amount ? toDecimal(row._sum.amount) : ZERO;
    if (row.type === "INCOME") {
      totalIncome = sum;
    } else if (row.type === "EXPENSE") {
      totalExpense = sum;
    }
  }

  const netCashFlow = totalIncome.minus(totalExpense);
  const currency = wallets[0]?.currency ?? userCurrency;

  return {
    totalBalance: formatMoneyString(totalBalance),
    totalIncome: formatMoneyString(totalIncome),
    totalExpense: formatMoneyString(totalExpense),
    netCashFlow: formatMoneyString(netCashFlow),
    currency,
    activeWalletCount: wallets.length,
    wallets: walletSummaries,
    period: {
      startDate: range.startDate,
      endDate: range.endDate,
    },
  };
}

export async function getDashboardCashFlow(
  userId: string,
  query: DashboardCashFlowQuery
): Promise<DashboardCashFlowDto> {
  await assertOwnedWalletIfProvided(userId, query.walletId);

  const range = resolveBangkokDateRange(query.startDate, query.endDate);
  const granularity: DashboardGranularity =
    query.granularity ?? (range.dayCount <= 62 ? "day" : "month");

  const [rows, currency] = await Promise.all([
    prisma.transaction.findMany({
      where: {
        userId,
        deletedAt: null,
        ...(query.walletId ? { walletId: query.walletId } : {}),
        transactionDate: {
          gte: range.startUtc,
          lte: range.endUtc,
        },
      },
      select: {
        type: true,
        amount: true,
        transactionDate: true,
      },
      orderBy: { transactionDate: "asc" },
    }),
    resolveUserCurrency(userId),
  ]);

  const bucketDefs = generateBucketKeys(
    range.startDate,
    range.endDate,
    granularity
  );
  const bucketTotals = new Map<
    string,
    { income: typeof ZERO; expense: typeof ZERO }
  >();
  for (const bucket of bucketDefs) {
    bucketTotals.set(bucket.key, { income: ZERO, expense: ZERO });
  }

  let totalIncome = ZERO;
  let totalExpense = ZERO;

  for (const row of rows) {
    const key =
      granularity === "day"
        ? toBangkokDateKey(row.transactionDate)
        : toBangkokMonthKey(row.transactionDate);
    const amount = toDecimal(row.amount);
    const entry = bucketTotals.get(key);

    if (row.type === "INCOME") {
      totalIncome = totalIncome.plus(amount);
      if (entry) {
        entry.income = entry.income.plus(amount);
      }
    } else if (row.type === "EXPENSE") {
      totalExpense = totalExpense.plus(amount);
      if (entry) {
        entry.expense = entry.expense.plus(amount);
      }
    }
  }

  const points: DashboardCashFlowPointDto[] = bucketDefs.map((bucket) => {
    const totals = bucketTotals.get(bucket.key) ?? {
      income: ZERO,
      expense: ZERO,
    };
    const net = totals.income.minus(totals.expense);
    return {
      key: bucket.key,
      label: bucket.label,
      income: formatMoneyString(totals.income),
      expense: formatMoneyString(totals.expense),
      net: formatMoneyString(net),
    };
  });

  return {
    granularity,
    currency,
    period: {
      startDate: range.startDate,
      endDate: range.endDate,
    },
    totals: {
      income: formatMoneyString(totalIncome),
      expense: formatMoneyString(totalExpense),
      net: formatMoneyString(totalIncome.minus(totalExpense)),
    },
    points,
  };
}

export async function getRecentTransactions(
  userId: string,
  query: DashboardRecentTransactionsQuery
): Promise<DashboardRecentTransactionDto[]> {
  await assertOwnedWalletIfProvided(userId, query.walletId);

  const hasDateFilter = Boolean(query.startDate || query.endDate);
  const dateFilter = hasDateFilter
    ? {
        ...(query.startDate
          ? { gte: parseDateBoundary(query.startDate, "start").utcDate }
          : {}),
        ...(query.endDate
          ? { lte: parseDateBoundary(query.endDate, "end").utcDate }
          : {}),
      }
    : undefined;

  const rows = await prisma.transaction.findMany({
    where: {
      userId,
      deletedAt: null,
      ...(query.walletId ? { walletId: query.walletId } : {}),
      ...(dateFilter ? { transactionDate: dateFilter } : {}),
    },
    select: {
      id: true,
      type: true,
      amount: true,
      description: true,
      note: true,
      transactionDate: true,
      createdAt: true,
      wallet: {
        select: {
          id: true,
          name: true,
          type: true,
          currency: true,
          color: true,
          icon: true,
        },
      },
      category: {
        select: {
          id: true,
          name: true,
          color: true,
          icon: true,
        },
      },
    },
    orderBy: [{ transactionDate: "desc" }, { createdAt: "desc" }],
    take: query.limit,
  });

  return rows.map((row) => ({
    id: row.id,
    type: row.type,
    amount: formatMoneyString(row.amount),
    description: row.description,
    note: row.note,
    transactionDate: row.transactionDate.toISOString(),
    createdAt: row.createdAt.toISOString(),
    wallet: row.wallet,
    category: row.category,
  }));
}

export async function getExpenseBreakdown(
  userId: string,
  query: DashboardExpenseBreakdownQuery
): Promise<DashboardExpenseBreakdownDto> {
  await assertOwnedWalletIfProvided(userId, query.walletId);

  const range = resolveBangkokDateRange(query.startDate, query.endDate);

  const [groups, currency] = await Promise.all([
    prisma.transaction.groupBy({
      by: ["categoryId"],
      where: {
        userId,
        type: "EXPENSE",
        deletedAt: null,
        ...(query.walletId ? { walletId: query.walletId } : {}),
        transactionDate: {
          gte: range.startUtc,
          lte: range.endUtc,
        },
      },
      _sum: { amount: true },
      _count: { _all: true },
    }),
    resolveUserCurrency(userId),
  ]);

  const categoryIds = groups
    .map((g) => g.categoryId)
    .filter((id): id is string => id !== null);

  const categories =
    categoryIds.length > 0
      ? await prisma.category.findMany({
          where: { id: { in: categoryIds } },
          select: { id: true, name: true, color: true, icon: true },
        })
      : [];

  const categoryMap = new Map(categories.map((c) => [c.id, c]));

  let totalExpense = ZERO;
  const rawItems = groups.map((group) => {
    const amount = group._sum.amount ? toDecimal(group._sum.amount) : ZERO;
    totalExpense = totalExpense.plus(amount);
    const cat = group.categoryId ? categoryMap.get(group.categoryId) : null;
    return {
      categoryId: group.categoryId,
      categoryName: cat?.name ?? "ไม่ระบุหมวดหมู่",
      color: cat?.color ?? null,
      icon: cat?.icon ?? null,
      amountDec: amount,
      transactionCount: group._count._all,
    };
  });

  rawItems.sort((a, b) => b.amountDec.comparedTo(a.amountDec));

  let condensed = rawItems;
  if (rawItems.length > query.limit) {
    const head = rawItems.slice(0, query.limit - 1);
    const tail = rawItems.slice(query.limit - 1);
    const tailAmount = tail.reduce((acc, item) => acc.plus(item.amountDec), ZERO);
    const tailCount = tail.reduce((acc, item) => acc + item.transactionCount, 0);
    condensed = [
      ...head,
      {
        categoryId: null,
        categoryName: "หมวดหมู่อื่นๆ",
        color: null,
        icon: "ellipsis",
        amountDec: tailAmount,
        transactionCount: tailCount,
      },
    ];
  }

  const items: DashboardExpenseBreakdownItemDto[] = condensed.map((item) => ({
    categoryId: item.categoryId,
    categoryName: item.categoryName,
    color: item.color,
    icon: item.icon,
    amount: formatMoneyString(item.amountDec),
    percentage: calculatePercentage(item.amountDec, totalExpense, 2),
    transactionCount: item.transactionCount,
  }));

  return {
    totalExpense: formatMoneyString(totalExpense),
    currency,
    period: {
      startDate: range.startDate,
      endDate: range.endDate,
    },
    items,
  };
}

export async function getBudgetOverview(
  userId: string,
  query: DashboardBudgetOverviewQuery
): Promise<DashboardBudgetOverviewDto> {
  const range = resolveBangkokDateRange(query.startDate, query.endDate);
  const periodStartDate = new Date(`${range.startDate}T00:00:00.000Z`);
  const periodEndDate = new Date(`${range.endDate}T00:00:00.000Z`);

  const [budgets, activeCount, currency] = await Promise.all([
    prisma.budget.findMany({
      where: {
        userId,
        isActive: true,
        startDate: { lte: periodEndDate },
        endDate: { gte: periodStartDate },
      },
      select: {
        id: true,
        name: true,
        amount: true,
        period: true,
        startDate: true,
        endDate: true,
        alertThreshold: true,
        categories: {
          select: { categoryId: true },
        },
      },
      orderBy: [{ endDate: "asc" }, { createdAt: "desc" }],
      take: query.limit,
    }),
    prisma.budget.count({
      where: {
        userId,
        isActive: true,
        startDate: { lte: periodEndDate },
        endDate: { gte: periodStartDate },
      },
    }),
    resolveUserCurrency(userId),
  ]);

  const spentResults = await Promise.all(
    budgets.map(async (budget) => {
      const startKey = budget.startDate.toISOString().slice(0, 10);
      const endKey = budget.endDate.toISOString().slice(0, 10);
      const categoryIds = budget.categories.map((bc) => bc.categoryId);

      const agg = await prisma.transaction.aggregate({
        where: {
          userId,
          type: "EXPENSE",
          deletedAt: null,
          ...(categoryIds.length > 0
            ? { categoryId: { in: categoryIds } }
            : {}),
          transactionDate: {
            gte: new Date(`${startKey}T00:00:00.000${BANGKOK_OFFSET}`),
            lte: new Date(`${endKey}T23:59:59.999${BANGKOK_OFFSET}`),
          },
        },
        _sum: { amount: true },
      });

      return agg._sum.amount ? toDecimal(agg._sum.amount) : ZERO;
    })
  );

  let totalBudget = ZERO;
  let totalSpent = ZERO;

  const items: DashboardBudgetOverviewItemDto[] = budgets.map((budget, idx) => {
    const budgetAmount = toDecimal(budget.amount);
    const spent = spentResults[idx] ?? ZERO;
    const remaining = budgetAmount.minus(spent);
    const pctStr = calculatePercentage(spent, budgetAmount, 2);
    const pctDec = toDecimal(pctStr);

    let status: BudgetHealthStatus = "NORMAL";
    if (spent.gt(budgetAmount) || pctDec.gte(100)) {
      status = "EXCEEDED";
    } else if (pctDec.gte(budget.alertThreshold)) {
      status = "WARNING";
    }

    totalBudget = totalBudget.plus(budgetAmount);
    totalSpent = totalSpent.plus(spent);

    return {
      id: budget.id,
      name: budget.name,
      period: budget.period,
      startDate: budget.startDate.toISOString().slice(0, 10),
      endDate: budget.endDate.toISOString().slice(0, 10),
      amount: formatMoneyString(budgetAmount),
      spent: formatMoneyString(spent),
      remaining: formatMoneyString(remaining),
      percentageUsed: pctStr,
      alertThreshold: budget.alertThreshold,
      status,
      categoryCount: budget.categories.length,
    };
  });

  return {
    totalBudget: formatMoneyString(totalBudget),
    totalSpent: formatMoneyString(totalSpent),
    totalRemaining: formatMoneyString(totalBudget.minus(totalSpent)),
    overallPercentageUsed: calculatePercentage(totalSpent, totalBudget, 2),
    activeCount,
    currency,
    period: {
      startDate: range.startDate,
      endDate: range.endDate,
    },
    items,
  };
}

export async function getSavingsOverview(
  userId: string,
  query: DashboardSavingsOverviewQuery
): Promise<DashboardSavingsOverviewDto> {
  const [goals, activeCount, currency] = await Promise.all([
    prisma.savingsGoal.findMany({
      where: {
        userId,
        status: "ACTIVE",
      },
      select: {
        id: true,
        name: true,
        targetAmount: true,
        currency: true,
        targetDate: true,
        status: true,
      },
      orderBy: [{ targetDate: "asc" }, { createdAt: "desc" }],
      take: query.limit,
    }),
    prisma.savingsGoal.count({
      where: {
        userId,
        status: "ACTIVE",
      },
    }),
    resolveUserCurrency(userId),
  ]);

  const goalIds = goals.map((g) => g.id);

  const contributionGroups =
    goalIds.length > 0
      ? await prisma.savingsContribution.groupBy({
          by: ["savingsGoalId", "type"],
          where: {
            savingsGoalId: { in: goalIds },
          },
          _sum: { amount: true },
        })
      : [];

  const goalNetMap = new Map<string, typeof ZERO>();
  for (const row of contributionGroups) {
    const current = goalNetMap.get(row.savingsGoalId) ?? ZERO;
    const sum = row._sum.amount ? toDecimal(row._sum.amount) : ZERO;
    if (row.type === "CONTRIBUTION") {
      goalNetMap.set(row.savingsGoalId, current.plus(sum));
    } else if (row.type === "WITHDRAWAL") {
      goalNetMap.set(row.savingsGoalId, current.minus(sum));
    }
  }

  let totalTargetAmount = ZERO;
  let totalCurrentAmount = ZERO;

  const items: DashboardSavingsOverviewItemDto[] = goals.map((goal) => {
    const target = toDecimal(goal.targetAmount);
    const rawCurrent = goalNetMap.get(goal.id) ?? ZERO;
    const current = rawCurrent.lt(0) ? ZERO : rawCurrent;
    const remaining = target.minus(current);
    const safeRemaining = remaining.lt(0) ? ZERO : remaining;

    totalTargetAmount = totalTargetAmount.plus(target);
    totalCurrentAmount = totalCurrentAmount.plus(current);

    return {
      id: goal.id,
      name: goal.name,
      currency: goal.currency,
      targetAmount: formatMoneyString(target),
      currentAmount: formatMoneyString(current),
      remainingAmount: formatMoneyString(safeRemaining),
      percentage: calculatePercentage(current, target, 2),
      targetDate: goal.targetDate
        ? goal.targetDate.toISOString().slice(0, 10)
        : null,
      status: goal.status,
    };
  });

  return {
    totalTargetAmount: formatMoneyString(totalTargetAmount),
    totalCurrentAmount: formatMoneyString(totalCurrentAmount),
    overallPercentage: calculatePercentage(
      totalCurrentAmount,
      totalTargetAmount,
      2
    ),
    activeCount,
    currency: goals[0]?.currency ?? currency,
    items,
  };
}
