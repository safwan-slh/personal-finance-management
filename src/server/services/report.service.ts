import { formatMoneyString } from "@/lib/decimal";
import { prisma } from "@/lib/prisma";
import type { AnalyticsExportQuery } from "@/lib/validations/analytics";
import { assertOwnership } from "@/server/middleware/auth-guard";
import {
  getAnalyticsCashFlow,
  getExpensesByCategory,
  getIncomeByCategory,
  resolveAnalyticsDateRange,
} from "@/server/services/analytics.service";
import { toBangkokDateKey } from "@/server/services/dashboard.service";

const UTF8_BOM = "\uFEFF";
const FORMULA_PREFIX_REGEX = /^[=+\-@\t\r]/;

export interface ExportCsvResult {
  filename: string;
  csvContent: string;
  rowCount: number;
}

/**
 * Escape a CSV cell value safely and neutralize spreadsheet formula injection.
 */
export function escapeCsvCell(value: string | number | null | undefined): string {
  if (value === null || value === undefined) {
    return "";
  }
  let text = String(value);
  if (FORMULA_PREFIX_REGEX.test(text)) {
    text = `'${text}`;
  }
  if (/[",\r\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

export function buildCsvDocument(
  headers: string[],
  rows: Array<Array<string | number | null | undefined>>
): string {
  const lines = [
    headers.map(escapeCsvCell).join(","),
    ...rows.map((row) => row.map(escapeCsvCell).join(",")),
  ];
  return `${UTF8_BOM}${lines.join("\r\n")}\r\n`;
}

async function resolveExportCurrency(
  userId: string,
  query: AnalyticsExportQuery
): Promise<string> {
  const [preference, wallet, category] = await Promise.all([
    prisma.userPreference.findUnique({
      where: { userId },
      select: { currency: true },
    }),
    query.walletId
      ? prisma.wallet.findUnique({
          where: { id: query.walletId },
          select: { id: true, userId: true, currency: true },
        })
      : Promise.resolve(null),
    query.categoryId
      ? prisma.category.findUnique({
          where: { id: query.categoryId },
          select: { id: true, userId: true, isSystem: true },
        })
      : Promise.resolve(null),
  ]);

  if (query.walletId) {
    assertOwnership(wallet?.userId, userId, "ไม่พบกระเป๋าเงินที่ต้องการ");
  }

  if (query.categoryId) {
    const allowed = Boolean(
      category && (category.isSystem || category.userId === userId)
    );
    assertOwnership(allowed ? userId : null, userId, "ไม่พบหมวดหมู่ที่ต้องการ");
  }

  return wallet?.currency ?? query.currency ?? preference?.currency ?? "THB";
}

export async function exportAnalyticsCsv(
  userId: string,
  query: AnalyticsExportQuery
): Promise<ExportCsvResult> {
  if (query.reportType === "summary") {
    const cashFlow = await getAnalyticsCashFlow(userId, query);
    const headers = [
      "ช่วงเวลา",
      "รายรับ",
      "รายจ่าย",
      "กระแสเงินสดสุทธิ",
      "ยอดสะสมสุทธิ",
      "สกุลเงิน",
    ];
    const rows = cashFlow.points.map((point) => [
      point.label,
      point.income,
      point.expense,
      point.net,
      point.cumulativeNet,
      cashFlow.currency,
    ]);
    rows.push([
      "รวมทั้งหมด",
      cashFlow.totals.income,
      cashFlow.totals.expense,
      cashFlow.totals.net,
      cashFlow.points[cashFlow.points.length - 1]?.cumulativeNet ??
        cashFlow.totals.net,
      cashFlow.currency,
    ]);

    return {
      filename: `analytics-summary_${cashFlow.dateRange.startDate}_${cashFlow.dateRange.endDate}.csv`,
      csvContent: buildCsvDocument(headers, rows),
      rowCount: cashFlow.points.length,
    };
  }

  if (query.reportType === "categories") {
    const [expenseBreakdown, incomeBreakdown] = await Promise.all([
      getExpensesByCategory(userId, { ...query, limit: 50 }),
      getIncomeByCategory(userId, { ...query, limit: 50 }),
    ]);

    const headers = [
      "ประเภท",
      "หมวดหมู่",
      "จำนวนรายการ",
      "จำนวนเงิน",
      "สัดส่วน (%)",
      "สกุลเงิน",
    ];
    const rows: Array<Array<string | number>> = [
      ...incomeBreakdown.items.map((item) => [
        "รายรับ",
        item.categoryName,
        item.transactionCount,
        item.amount,
        item.percentage,
        incomeBreakdown.currency,
      ]),
      ...expenseBreakdown.items.map((item) => [
        "รายจ่าย",
        item.categoryName,
        item.transactionCount,
        item.amount,
        item.percentage,
        expenseBreakdown.currency,
      ]),
    ];

    return {
      filename: `analytics-categories_${expenseBreakdown.period.startDate}_${expenseBreakdown.period.endDate}.csv`,
      csvContent: buildCsvDocument(headers, rows),
      rowCount: rows.length,
    };
  }

  const currency = await resolveExportCurrency(userId, query);
  const range = resolveAnalyticsDateRange(query);

  const transactions = await prisma.transaction.findMany({
    where: {
      userId,
      deletedAt: null,
      ...(query.walletId ? { walletId: query.walletId } : { wallet: { currency } }),
      ...(query.categoryId ? { categoryId: query.categoryId } : {}),
      transactionDate: {
        gte: range.startUtc,
        lte: range.endUtc,
      },
    },
    select: {
      transactionDate: true,
      type: true,
      amount: true,
      description: true,
      note: true,
      wallet: {
        select: { name: true, currency: true },
      },
      category: {
        select: { name: true },
      },
    },
    orderBy: [{ transactionDate: "desc" }, { createdAt: "desc" }],
    take: 10000,
  });

  const headers = [
    "วันที่",
    "ประเภท",
    "หมวดหมู่",
    "กระเป๋าเงิน",
    "จำนวนเงิน",
    "สกุลเงิน",
    "รายละเอียด",
    "หมายเหตุ",
  ];

  const rows = transactions.map((tx) => [
    toBangkokDateKey(tx.transactionDate),
    tx.type === "INCOME" ? "รายรับ" : "รายจ่าย",
    tx.category?.name ?? "ไม่ระบุหมวดหมู่",
    tx.wallet.name,
    formatMoneyString(tx.amount),
    tx.wallet.currency,
    tx.description ?? "",
    tx.note ?? "",
  ]);

  return {
    filename: `analytics-transactions_${range.startDate}_${range.endDate}.csv`,
    csvContent: buildCsvDocument(headers, rows),
    rowCount: rows.length,
  };
}
