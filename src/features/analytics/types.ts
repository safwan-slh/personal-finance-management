import type { TransactionType } from "@prisma/client";
import type {
  AnalyticsCashFlowDto,
  AnalyticsCategoryBreakdownDto,
  AnalyticsIncomeExpenseDto,
  AnalyticsOverviewDto,
  AnalyticsTrendsDto,
} from "@/server/services/analytics.service";

export type {
  AnalyticsCashFlowDto,
  AnalyticsCashFlowPointDto,
  AnalyticsCategoryBreakdownDto,
  AnalyticsCategoryItemDto,
  AnalyticsCategoryTrendItemDto,
  AnalyticsComparisonMetric,
  AnalyticsDatePeriod,
  AnalyticsIncomeExpenseDto,
  AnalyticsIncomeExpenseItemDto,
  AnalyticsOverviewDto,
  AnalyticsTrendsDto,
} from "@/server/services/analytics.service";

export interface AnalyticsFilterWalletOption {
  id: string;
  name: string;
  currency: string;
}

export interface AnalyticsFilterCategoryOption {
  id: string;
  name: string;
  type: TransactionType;
  color: string | null;
  icon: string | null;
}

export interface AnalyticsInitialData {
  overview: AnalyticsOverviewDto;
  incomeExpense: AnalyticsIncomeExpenseDto;
  expensesByCategory: AnalyticsCategoryBreakdownDto;
  incomeByCategory: AnalyticsCategoryBreakdownDto;
  cashFlow: AnalyticsCashFlowDto;
  trends: AnalyticsTrendsDto;
}
