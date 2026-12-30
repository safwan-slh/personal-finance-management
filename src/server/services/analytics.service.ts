import Decimal from "decimal.js";
import type { Prisma, TransactionType } from "@prisma/client";
import {
  calculatePercentage,
  formatMoneyString,
  toDecimal,
  ZERO,
} from "@/lib/decimal";
import { prisma } from "@/lib/prisma";
import type {
  AnalyticsCategoryBreakdownQuery,
  AnalyticsCashFlowQuery,
  AnalyticsIncomeExpenseQuery,
  AnalyticsOverviewQuery,
  AnalyticsPeriod,
  AnalyticsTrendsQuery,
} from "@/lib/validations/analytics";
import { assertOwnership } from "@/server/middleware/auth-guard";
import {
  resolveBangkokDateRange,
  toBangkokDateKey,
  toBangkokMonthKey,
  type ResolvedDateRange,
} from "@/server/services/dashboard.service";

const BANGKOK_OFFSET = "+07:00";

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

export interface AnalyticsDatePeriod {
  startDate: string;
  endDate: string;
}

export interface AnalyticsComparisonMetric {
  current: string;
  previous: string;
  changeAmount: string;
  changePercent: string | null;
}

export interface AnalyticsOverviewDto {
  currency: string;
  timezone: string;
  period: AnalyticsDatePeriod;
  previousPeriod: AnalyticsDatePeriod;
  totalIncome: string;
  totalExpense: string;
  netCashFlow: string;
  savingsRate: string;
  averageDailyIncome: string;
  averageDailyExpense: string;
  transactionCount: number;
  incomeCount: number;
  expenseCount: number;
  comparison: {
    income: AnalyticsComparisonMetric;
    expense: AnalyticsComparisonMetric;
    netCashFlow: AnalyticsComparisonMetric;
  };
}

export interface AnalyticsIncomeExpenseItemDto {
  key: string;
  label: string;
  income: string;
  expense: string;
  net: string;
}

export interface AnalyticsIncomeExpenseDto {
  currency: string;
  timezone: string;
  period: AnalyticsPeriod;
  dateRange: AnalyticsDatePeriod;
  totals: {
    income: string;
    expense: string;
    net: string;
  };
  items: AnalyticsIncomeExpenseItemDto[];
}

export interface AnalyticsCategoryItemDto {
  categoryId: string | null;
  categoryName: string;
  color: string | null;
  icon: string | null;
  amount: string;
  percentage: string;
  transactionCount: number;
}

export interface AnalyticsCategoryBreakdownDto {
  type: TransactionType;
  currency: string;
  timezone: string;
  period: AnalyticsDatePeriod;
  totalAmount: string;
  totalTransactions: number;
  items: AnalyticsCategoryItemDto[];
}

export interface AnalyticsCashFlowPointDto {
  key: string;
  label: string;
  income: string;
  expense: string;
  net: string;
  cumulativeNet: string;
}

export interface AnalyticsCashFlowDto {
  currency: string;
  timezone: string;
  period: AnalyticsPeriod;
  dateRange: AnalyticsDatePeriod;
  totals: {
    income: string;
    expense: string;
    net: string;
  };
  points: AnalyticsCashFlowPointDto[];
}

export interface AnalyticsCategoryTrendItemDto {
  categoryId: string | null;
  categoryName: string;
  color: string | null;
  icon: string | null;
  currentAmount: string;
  previousAmount: string;
  changeAmount: string;
  changePercent: string | null;
}

export interface AnalyticsTrendsDto {
  currency: string;
  timezone: string;
  period: AnalyticsDatePeriod;
  previousPeriod: AnalyticsDatePeriod;
  income: AnalyticsComparisonMetric;
  expense: AnalyticsComparisonMetric;
  netCashFlow: AnalyticsComparisonMetric;
  savingsRate: {
    current: string;
    previous: string;
    changePoints: string;
  };
  topExpenseChanges: AnalyticsCategoryTrendItemDto[];
}

interface ResolvedAnalyticsContext {
  currency: string;
  timezone: string;
}

function getLastDayOfMonth(year: number, monthIndexZeroBased: number): number {
  return new Date(Date.UTC(year, monthIndexZeroBased + 1, 0)).getUTCDate();
}

function formatDateKeyUtc(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function addUtcDays(dateKey: string, days: number): string {
  const date = new Date(`${dateKey}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return formatDateKeyUtc(date);
}

function toUtcRangeFromDateKeys(
  startDate: string,
  endDate: string
): ResolvedDateRange {
  const startUtc = new Date(`${startDate}T00:00:00.000${BANGKOK_OFFSET}`);
  const endUtc = new Date(`${endDate}T23:59:59.999${BANGKOK_OFFSET}`);
  const startDayMs = Date.parse(`${startDate}T00:00:00.000Z`);
  const endDayMs = Date.parse(`${endDate}T00:00:00.000Z`);
  const dayCount = Math.max(
    1,
    Math.floor((endDayMs - startDayMs) / (24 * 60 * 60 * 1000)) + 1
  );

  return {
    startDate,
    endDate,
    startUtc,
    endUtc,
    dayCount,
  };
}

/**
 * Resolve date range for analytics endpoints.
 * If `year` is supplied without explicit startDate/endDate, resolves the full calendar year.
 */
export function resolveAnalyticsDateRange(
  params: {
    startDate?: string;
    endDate?: string;
    year?: number;
  },
  now: Date = new Date()
): ResolvedDateRange {
  if (params.year && !params.startDate && !params.endDate) {
    return toUtcRangeFromDateKeys(`${params.year}-01-01`, `${params.year}-12-31`);
  }
  return resolveBangkokDateRange(params.startDate, params.endDate, now);
}

/**
 * Compute the immediately preceding period of equal length (or previous full calendar month
 * when the current range spans a full calendar month).
 */
export function resolvePreviousDateRange(
  current: ResolvedDateRange
): ResolvedDateRange {
  const [startYear, startMonth, startDay] = current.startDate
    .split("-")
    .map(Number);
  const [endYear, endMonth, endDay] = current.endDate.split("-").map(Number);

  const lastDayOfEndMonth = getLastDayOfMonth(endYear, endMonth - 1);
  const isFullSingleMonth =
    startYear === endYear &&
    startMonth === endMonth &&
    startDay === 1 &&
    endDay === lastDayOfEndMonth;

  if (isFullSingleMonth) {
    const prevMonth = startMonth === 1 ? 12 : startMonth - 1;
    const prevYear = startMonth === 1 ? startYear - 1 : startYear;
    const prevLastDay = getLastDayOfMonth(prevYear, prevMonth - 1);
    const prevStart = `${String(prevYear).padStart(4, "0")}-${String(prevMonth).padStart(2, "0")}-01`;
    const prevEnd = `${String(prevYear).padStart(4, "0")}-${String(prevMonth).padStart(2, "0")}-${String(prevLastDay).padStart(2, "0")}`;
    return toUtcRangeFromDateKeys(prevStart, prevEnd);
  }

  const prevEnd = addUtcDays(current.startDate, -1);
  const prevStart = addUtcDays(prevEnd, -(current.dayCount - 1));
  return toUtcRangeFromDateKeys(prevStart, prevEnd);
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

function formatThaiYearLabel(yearKey: string): string {
  return String(Number(yearKey) + 543);
}

function generatePeriodBuckets(
  startDateKey: string,
  endDateKey: string,
  period: AnalyticsPeriod
): Array<{ key: string; label: string }> {
  const buckets: Array<{ key: string; label: string }> = [];

  if (period === "DAILY") {
    const cursor = new Date(`${startDateKey}T00:00:00.000Z`);
    const end = new Date(`${endDateKey}T00:00:00.000Z`);
    while (cursor.getTime() <= end.getTime()) {
      const key = formatDateKeyUtc(cursor);
      buckets.push({ key, label: formatThaiDayLabel(key) });
      cursor.setUTCDate(cursor.getUTCDate() + 1);
    }
    return buckets;
  }

  if (period === "YEARLY") {
    const startYear = Number(startDateKey.slice(0, 4));
    const endYear = Number(endDateKey.slice(0, 4));
    for (let y = startYear; y <= endYear; y += 1) {
      const key = String(y).padStart(4, "0");
      buckets.push({ key, label: formatThaiYearLabel(key) });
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

function toBucketKey(date: Date, period: AnalyticsPeriod): string {
  if (period === "DAILY") {
    return toBangkokDateKey(date);
  }
  if (period === "YEARLY") {
    return toBangkokDateKey(date).slice(0, 4);
  }
  return toBangkokMonthKey(date);
}

function resolvePeriod(
  requested: AnalyticsPeriod | undefined,
  range: ResolvedDateRange,
  year?: number
): AnalyticsPeriod {
  if (requested) {
    return requested;
  }
  if (year) {
    return "MONTHLY";
  }
  if (range.dayCount <= 62) {
    return "DAILY";
  }
  if (range.dayCount <= 731) {
    return "MONTHLY";
  }
  return "YEARLY";
}

function calculateSignedPercentage(
  numerator: Decimal,
  denominator: Decimal
): string {
  if (denominator.lte(0)) {
    return ZERO.toFixed(2);
  }
  return numerator
    .div(denominator)
    .mul(100)
    .toFixed(2, Decimal.ROUND_HALF_UP);
}

function buildComparisonMetric(
  current: Decimal,
  previous: Decimal
): AnalyticsComparisonMetric {
  const changeAmount = current.minus(previous);
  let changePercent: string | null = null;

  if (previous.eq(0)) {
    changePercent = current.eq(0) ? "0.00" : null;
  } else {
    changePercent = changeAmount
      .div(previous.abs())
      .mul(100)
      .toFixed(2, Decimal.ROUND_HALF_UP);
  }

  return {
    current: formatMoneyString(current),
    previous: formatMoneyString(previous),
    changeAmount: formatMoneyString(changeAmount),
    changePercent,
  };
}

async function resolveAnalyticsContextAndFilters(
  userId: string,
  filters: {
    walletId?: string;
    categoryId?: string;
    currency?: string;
  }
): Promise<ResolvedAnalyticsContext> {
  const [preference, wallet, category] = await Promise.all([
    prisma.userPreference.findUnique({
      where: { userId },
      select: { currency: true, timezone: true },
    }),
    filters.walletId
      ? prisma.wallet.findUnique({
          where: { id: filters.walletId },
          select: { id: true, userId: true, currency: true },
        })
      : Promise.resolve(null),
    filters.categoryId
      ? prisma.category.findUnique({
          where: { id: filters.categoryId },
          select: { id: true, userId: true, isSystem: true },
        })
      : Promise.resolve(null),
  ]);

  if (filters.walletId) {
    assertOwnership(wallet?.userId, userId, "ไม่พบกระเป๋าเงินที่ต้องการ");
  }

  if (filters.categoryId) {
    const isAllowedCategory = Boolean(
      category && (category.isSystem || category.userId === userId)
    );
    assertOwnership(
      isAllowedCategory ? userId : null,
      userId,
      "ไม่พบหมวดหมู่ที่ต้องการ"
    );
  }

  const currency =
    wallet?.currency ?? filters.currency ?? preference?.currency ?? "THB";
  const timezone = preference?.timezone ?? "Asia/Bangkok";

  return { currency, timezone };
}

function buildTransactionWhere(
  userId: string,
  range: ResolvedDateRange,
  currency: string,
  filters: {
    walletId?: string;
    categoryId?: string;
    type?: TransactionType;
  }
): Prisma.TransactionWhereInput {
  return {
    userId,
    deletedAt: null,
    ...(filters.type ? { type: filters.type } : {}),
    ...(filters.walletId
      ? { walletId: filters.walletId }
      : { wallet: { currency } }),
    ...(filters.categoryId ? { categoryId: filters.categoryId } : {}),
    transactionDate: {
      gte: range.startUtc,
      lte: range.endUtc,
    },
  };
}

export async function getAnalyticsOverview(
  userId: string,
  query: AnalyticsOverviewQuery
): Promise<AnalyticsOverviewDto> {
  const context = await resolveAnalyticsContextAndFilters(userId, query);
  const currentRange = resolveAnalyticsDateRange(query);
  const previousRange = resolvePreviousDateRange(currentRange);

  const [currentGroups, previousGroups] = await Promise.all([
    prisma.transaction.groupBy({
      by: ["type"],
      where: buildTransactionWhere(userId, currentRange, context.currency, query),
      _sum: { amount: true },
      _count: { _all: true },
    }),
    prisma.transaction.groupBy({
      by: ["type"],
      where: buildTransactionWhere(userId, previousRange, context.currency, query),
      _sum: { amount: true },
    }),
  ]);

  let currentIncome = ZERO;
  let currentExpense = ZERO;
  let incomeCount = 0;
  let expenseCount = 0;

  for (const row of currentGroups) {
    const sum = row._sum.amount ? toDecimal(row._sum.amount) : ZERO;
    if (row.type === "INCOME") {
      currentIncome = sum;
      incomeCount = row._count._all;
    } else if (row.type === "EXPENSE") {
      currentExpense = sum;
      expenseCount = row._count._all;
    }
  }

  let previousIncome = ZERO;
  let previousExpense = ZERO;
  for (const row of previousGroups) {
    const sum = row._sum.amount ? toDecimal(row._sum.amount) : ZERO;
    if (row.type === "INCOME") {
      previousIncome = sum;
    } else if (row.type === "EXPENSE") {
      previousExpense = sum;
    }
  }

  const currentNet = currentIncome.minus(currentExpense);
  const previousNet = previousIncome.minus(previousExpense);
  const savingsRate = calculateSignedPercentage(currentNet, currentIncome);
  const dayCountDec = new Decimal(currentRange.dayCount);
  const avgDailyIncome = currentIncome.div(dayCountDec);
  const avgDailyExpense = currentExpense.div(dayCountDec);

  return {
    currency: context.currency,
    timezone: context.timezone,
    period: {
      startDate: currentRange.startDate,
      endDate: currentRange.endDate,
    },
    previousPeriod: {
      startDate: previousRange.startDate,
      endDate: previousRange.endDate,
    },
    totalIncome: formatMoneyString(currentIncome),
    totalExpense: formatMoneyString(currentExpense),
    netCashFlow: formatMoneyString(currentNet),
    savingsRate,
    averageDailyIncome: formatMoneyString(avgDailyIncome),
    averageDailyExpense: formatMoneyString(avgDailyExpense),
    transactionCount: incomeCount + expenseCount,
    incomeCount,
    expenseCount,
    comparison: {
      income: buildComparisonMetric(currentIncome, previousIncome),
      expense: buildComparisonMetric(currentExpense, previousExpense),
      netCashFlow: buildComparisonMetric(currentNet, previousNet),
    },
  };
}

export async function getIncomeExpenseComparison(
  userId: string,
  query: AnalyticsIncomeExpenseQuery
): Promise<AnalyticsIncomeExpenseDto> {
  const context = await resolveAnalyticsContextAndFilters(userId, query);
  const range = resolveAnalyticsDateRange(query);
  const period = resolvePeriod(query.period, range, query.year);

  const rows = await prisma.transaction.findMany({
    where: buildTransactionWhere(userId, range, context.currency, query),
    select: {
      type: true,
      amount: true,
      transactionDate: true,
    },
    orderBy: { transactionDate: "asc" },
  });

  const bucketDefs = generatePeriodBuckets(range.startDate, range.endDate, period);
  const bucketMap = new Map<string, { income: Decimal; expense: Decimal }>();
  for (const bucket of bucketDefs) {
    bucketMap.set(bucket.key, { income: ZERO, expense: ZERO });
  }

  let totalIncome = ZERO;
  let totalExpense = ZERO;

  for (const row of rows) {
    const key = toBucketKey(row.transactionDate, period);
    const amount = toDecimal(row.amount);
    const entry = bucketMap.get(key);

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

  const items: AnalyticsIncomeExpenseItemDto[] = bucketDefs.map((bucket) => {
    const totals = bucketMap.get(bucket.key) ?? { income: ZERO, expense: ZERO };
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
    currency: context.currency,
    timezone: context.timezone,
    period,
    dateRange: {
      startDate: range.startDate,
      endDate: range.endDate,
    },
    totals: {
      income: formatMoneyString(totalIncome),
      expense: formatMoneyString(totalExpense),
      net: formatMoneyString(totalIncome.minus(totalExpense)),
    },
    items,
  };
}

async function getBreakdownByCategory(
  userId: string,
  type: TransactionType,
  query: AnalyticsCategoryBreakdownQuery
): Promise<AnalyticsCategoryBreakdownDto> {
  const context = await resolveAnalyticsContextAndFilters(userId, query);
  const range = resolveAnalyticsDateRange(query);

  const groups = await prisma.transaction.groupBy({
    by: ["categoryId"],
    where: buildTransactionWhere(userId, range, context.currency, {
      ...query,
      type,
    }),
    _sum: { amount: true },
    _count: { _all: true },
  });

  const categoryIds = groups
    .map((group) => group.categoryId)
    .filter((id): id is string => id !== null);

  const categories =
    categoryIds.length > 0
      ? await prisma.category.findMany({
          where: { id: { in: categoryIds } },
          select: { id: true, name: true, color: true, icon: true },
        })
      : [];

  const categoryMap = new Map(categories.map((cat) => [cat.id, cat]));

  let totalAmount = ZERO;
  let totalTransactions = 0;

  const rawItems = groups.map((group) => {
    const amount = group._sum.amount ? toDecimal(group._sum.amount) : ZERO;
    totalAmount = totalAmount.plus(amount);
    totalTransactions += group._count._all;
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

  const items: AnalyticsCategoryItemDto[] = condensed.map((item) => ({
    categoryId: item.categoryId,
    categoryName: item.categoryName,
    color: item.color,
    icon: item.icon,
    amount: formatMoneyString(item.amountDec),
    percentage: calculatePercentage(item.amountDec, totalAmount, 2),
    transactionCount: item.transactionCount,
  }));

  return {
    type,
    currency: context.currency,
    timezone: context.timezone,
    period: {
      startDate: range.startDate,
      endDate: range.endDate,
    },
    totalAmount: formatMoneyString(totalAmount),
    totalTransactions,
    items,
  };
}

export async function getExpensesByCategory(
  userId: string,
  query: AnalyticsCategoryBreakdownQuery
): Promise<AnalyticsCategoryBreakdownDto> {
  return getBreakdownByCategory(userId, "EXPENSE", query);
}

export async function getIncomeByCategory(
  userId: string,
  query: AnalyticsCategoryBreakdownQuery
): Promise<AnalyticsCategoryBreakdownDto> {
  return getBreakdownByCategory(userId, "INCOME", query);
}

export async function getAnalyticsCashFlow(
  userId: string,
  query: AnalyticsCashFlowQuery
): Promise<AnalyticsCashFlowDto> {
  const comparison = await getIncomeExpenseComparison(userId, query);

  let cumulative = ZERO;
  const points: AnalyticsCashFlowPointDto[] = comparison.items.map((item) => {
    cumulative = cumulative.plus(toDecimal(item.net));
    return {
      key: item.key,
      label: item.label,
      income: item.income,
      expense: item.expense,
      net: item.net,
      cumulativeNet: formatMoneyString(cumulative),
    };
  });

  return {
    currency: comparison.currency,
    timezone: comparison.timezone,
    period: comparison.period,
    dateRange: comparison.dateRange,
    totals: comparison.totals,
    points,
  };
}

export async function getAnalyticsTrends(
  userId: string,
  query: AnalyticsTrendsQuery
): Promise<AnalyticsTrendsDto> {
  const context = await resolveAnalyticsContextAndFilters(userId, query);
  const currentRange = resolveAnalyticsDateRange(query);
  const previousRange = resolvePreviousDateRange(currentRange);

  const [
    currentGroups,
    previousGroups,
    currentExpenseByCategory,
    previousExpenseByCategory,
  ] = await Promise.all([
    prisma.transaction.groupBy({
      by: ["type"],
      where: buildTransactionWhere(userId, currentRange, context.currency, query),
      _sum: { amount: true },
    }),
    prisma.transaction.groupBy({
      by: ["type"],
      where: buildTransactionWhere(userId, previousRange, context.currency, query),
      _sum: { amount: true },
    }),
    prisma.transaction.groupBy({
      by: ["categoryId"],
      where: buildTransactionWhere(userId, currentRange, context.currency, {
        ...query,
        type: "EXPENSE",
      }),
      _sum: { amount: true },
    }),
    prisma.transaction.groupBy({
      by: ["categoryId"],
      where: buildTransactionWhere(userId, previousRange, context.currency, {
        ...query,
        type: "EXPENSE",
      }),
      _sum: { amount: true },
    }),
  ]);

  let currentIncome = ZERO;
  let currentExpense = ZERO;
  for (const row of currentGroups) {
    const sum = row._sum.amount ? toDecimal(row._sum.amount) : ZERO;
    if (row.type === "INCOME") currentIncome = sum;
    else if (row.type === "EXPENSE") currentExpense = sum;
  }

  let previousIncome = ZERO;
  let previousExpense = ZERO;
  for (const row of previousGroups) {
    const sum = row._sum.amount ? toDecimal(row._sum.amount) : ZERO;
    if (row.type === "INCOME") previousIncome = sum;
    else if (row.type === "EXPENSE") previousExpense = sum;
  }

  const currentNet = currentIncome.minus(currentExpense);
  const previousNet = previousIncome.minus(previousExpense);
  const currentSavingsRate = calculateSignedPercentage(currentNet, currentIncome);
  const previousSavingsRate = calculateSignedPercentage(
    previousNet,
    previousIncome
  );
  const savingsRateChangePoints = toDecimal(currentSavingsRate)
    .minus(toDecimal(previousSavingsRate))
    .toFixed(2, Decimal.ROUND_HALF_UP);

  const categoryAmountMap = new Map<
    string,
    { categoryId: string | null; current: Decimal; previous: Decimal }
  >();

  for (const row of currentExpenseByCategory) {
    const mapKey = row.categoryId ?? "__uncategorized__";
    const amount = row._sum.amount ? toDecimal(row._sum.amount) : ZERO;
    categoryAmountMap.set(mapKey, {
      categoryId: row.categoryId,
      current: amount,
      previous: ZERO,
    });
  }

  for (const row of previousExpenseByCategory) {
    const mapKey = row.categoryId ?? "__uncategorized__";
    const amount = row._sum.amount ? toDecimal(row._sum.amount) : ZERO;
    const existing = categoryAmountMap.get(mapKey);
    if (existing) {
      existing.previous = amount;
    } else {
      categoryAmountMap.set(mapKey, {
        categoryId: row.categoryId,
        current: ZERO,
        previous: amount,
      });
    }
  }

  const allCategoryIds = Array.from(categoryAmountMap.values())
    .map((entry) => entry.categoryId)
    .filter((id): id is string => id !== null);

  const categories =
    allCategoryIds.length > 0
      ? await prisma.category.findMany({
          where: { id: { in: allCategoryIds } },
          select: { id: true, name: true, color: true, icon: true },
        })
      : [];

  const categoryLookup = new Map(categories.map((cat) => [cat.id, cat]));

  const categoryChanges = Array.from(categoryAmountMap.values())
    .map((entry) => {
      const cat = entry.categoryId ? categoryLookup.get(entry.categoryId) : null;
      const metric = buildComparisonMetric(entry.current, entry.previous);
      const absDelta = toDecimal(metric.changeAmount).abs();
      return {
        absDelta,
        item: {
          categoryId: entry.categoryId,
          categoryName: cat?.name ?? "ไม่ระบุหมวดหมู่",
          color: cat?.color ?? null,
          icon: cat?.icon ?? null,
          currentAmount: metric.current,
          previousAmount: metric.previous,
          changeAmount: metric.changeAmount,
          changePercent: metric.changePercent,
        } satisfies AnalyticsCategoryTrendItemDto,
      };
    })
    .sort((a, b) => b.absDelta.comparedTo(a.absDelta))
    .slice(0, query.limit)
    .map((entry) => entry.item);

  return {
    currency: context.currency,
    timezone: context.timezone,
    period: {
      startDate: currentRange.startDate,
      endDate: currentRange.endDate,
    },
    previousPeriod: {
      startDate: previousRange.startDate,
      endDate: previousRange.endDate,
    },
    income: buildComparisonMetric(currentIncome, previousIncome),
    expense: buildComparisonMetric(currentExpense, previousExpense),
    netCashFlow: buildComparisonMetric(currentNet, previousNet),
    savingsRate: {
      current: currentSavingsRate,
      previous: previousSavingsRate,
      changePoints: savingsRateChangePoints,
    },
    topExpenseChanges: categoryChanges,
  };
}
