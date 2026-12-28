import type {
  DashboardBudgetOverviewDto,
  DashboardCashFlowDto,
  DashboardExpenseBreakdownDto,
  DashboardRecentTransactionDto,
  DashboardSavingsOverviewDto,
  DashboardSummaryDto,
} from "@/server/services/dashboard.service";

export type {
  DashboardBudgetOverviewDto,
  DashboardCashFlowDto,
  DashboardExpenseBreakdownDto,
  DashboardRecentTransactionDto,
  DashboardSavingsOverviewDto,
  DashboardSummaryDto,
};

export type DashboardDatePreset =
  | "this_month"
  | "last_month"
  | "last_3_months"
  | "this_year"
  | "custom";

export interface DashboardFilterState {
  preset: DashboardDatePreset;
  startDate: string;
  endDate: string;
  walletId: string;
}

export interface DashboardInitialData {
  summary: DashboardSummaryDto;
  cashFlow: DashboardCashFlowDto;
  recentTransactions: DashboardRecentTransactionDto[];
  expenseBreakdown: DashboardExpenseBreakdownDto;
  budgetOverview: DashboardBudgetOverviewDto;
  savingsOverview: DashboardSavingsOverviewDto;
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function getLastDay(year: number, monthIndexZeroBased: number): number {
  return new Date(Date.UTC(year, monthIndexZeroBased + 1, 0)).getUTCDate();
}

/**
 * Compute YYYY-MM-DD start/end dates for a preset relative to an Asia/Bangkok anchor date.
 */
export function getPresetDateRange(
  preset: Exclude<DashboardDatePreset, "custom">,
  anchorDateKey: string
): { startDate: string; endDate: string } {
  const [yearStr, monthStr] = anchorDateKey.split("-");
  const year = Number(yearStr);
  const month = Number(monthStr); // 1..12

  switch (preset) {
    case "this_month": {
      const lastDay = getLastDay(year, month - 1);
      return {
        startDate: `${year}-${pad2(month)}-01`,
        endDate: `${year}-${pad2(month)}-${pad2(lastDay)}`,
      };
    }
    case "last_month": {
      const targetYear = month === 1 ? year - 1 : year;
      const targetMonth = month === 1 ? 12 : month - 1;
      const lastDay = getLastDay(targetYear, targetMonth - 1);
      return {
        startDate: `${targetYear}-${pad2(targetMonth)}-01`,
        endDate: `${targetYear}-${pad2(targetMonth)}-${pad2(lastDay)}`,
      };
    }
    case "last_3_months": {
      const endLastDay = getLastDay(year, month - 1);
      const startTotalMonths = year * 12 + (month - 1) - 2;
      const startYear = Math.floor(startTotalMonths / 12);
      const startMonth = (startTotalMonths % 12) + 1;
      return {
        startDate: `${startYear}-${pad2(startMonth)}-01`,
        endDate: `${year}-${pad2(month)}-${pad2(endLastDay)}`,
      };
    }
    case "this_year": {
      return {
        startDate: `${year}-01-01`,
        endDate: `${year}-12-31`,
      };
    }
  }
}

export function formatThaiDate(isoOrDateOnly: string): string {
  const date = new Date(
    isoOrDateOnly.length === 10
      ? `${isoOrDateOnly}T00:00:00+07:00`
      : isoOrDateOnly
  );
  return new Intl.DateTimeFormat("th-TH", {
    timeZone: "Asia/Bangkok",
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}
