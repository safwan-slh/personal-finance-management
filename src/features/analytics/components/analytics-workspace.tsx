"use client";

import { useCallback, useRef, useState } from "react";
import { toast } from "sonner";
import { ErrorState } from "@/components/shared/error-state";
import { PageHeader } from "@/components/shared/page-header";
import type {
  AnalyticsPeriod,
  AnalyticsReportType,
} from "@/lib/validations/analytics";
import type {
  AnalyticsCashFlowDto,
  AnalyticsCategoryBreakdownDto,
  AnalyticsFilterCategoryOption,
  AnalyticsFilterWalletOption,
  AnalyticsIncomeExpenseDto,
  AnalyticsInitialData,
  AnalyticsOverviewDto,
  AnalyticsTrendsDto,
} from "@/features/analytics/types";
import {
  AnalyticsFilterBar,
  type AnalyticsDatePreset,
  type AnalyticsFilterState,
} from "@/features/analytics/components/analytics-filter-bar";
import { AnalyticsOverviewCards } from "@/features/analytics/components/analytics-overview-cards";
import { CashFlowTrendChart } from "@/features/analytics/components/cash-flow-trend-chart";
import { CategoryBreakdownChart } from "@/features/analytics/components/category-breakdown-chart";
import { IncomeExpenseCharts } from "@/features/analytics/components/income-expense-charts";
import { TrendComparisonCard } from "@/features/analytics/components/trend-comparison-card";

interface AnalyticsWorkspaceProps {
  anchorDateKey: string;
  initialData: AnalyticsInitialData;
  wallets: AnalyticsFilterWalletOption[];
  categories: AnalyticsFilterCategoryOption[];
}

interface ApiEnvelope<T> {
  success: boolean;
  data?: T;
  error?: { message?: string };
}

function getLastDayOfMonth(year: number, monthIndexZeroBased: number): number {
  return new Date(Date.UTC(year, monthIndexZeroBased + 1, 0)).getUTCDate();
}

function shiftYearMonth(
  year: number,
  month: number,
  deltaMonths: number
): { year: number; month: number } {
  const total = year * 12 + (month - 1) + deltaMonths;
  const nextYear = Math.floor(total / 12);
  const nextMonth = (total % 12) + 1;
  return { year: nextYear, month: nextMonth };
}

function formatDateParts(year: number, month: number, day: number): string {
  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function computePresetRange(
  preset: Exclude<AnalyticsDatePreset, "CUSTOM">,
  anchorDateKey: string
): { startDate: string; endDate: string; period: AnalyticsPeriod } {
  const [year, month] = anchorDateKey.split("-").map(Number);

  if (preset === "THIS_MONTH") {
    const lastDay = getLastDayOfMonth(year, month - 1);
    return {
      startDate: formatDateParts(year, month, 1),
      endDate: formatDateParts(year, month, lastDay),
      period: "DAILY",
    };
  }

  if (preset === "LAST_MONTH") {
    const prev = shiftYearMonth(year, month, -1);
    const lastDay = getLastDayOfMonth(prev.year, prev.month - 1);
    return {
      startDate: formatDateParts(prev.year, prev.month, 1),
      endDate: formatDateParts(prev.year, prev.month, lastDay),
      period: "DAILY",
    };
  }

  if (preset === "LAST_3_MONTHS") {
    const start = shiftYearMonth(year, month, -2);
    const lastDay = getLastDayOfMonth(year, month - 1);
    return {
      startDate: formatDateParts(start.year, start.month, 1),
      endDate: formatDateParts(year, month, lastDay),
      period: "MONTHLY",
    };
  }

  if (preset === "LAST_6_MONTHS") {
    const start = shiftYearMonth(year, month, -5);
    const lastDay = getLastDayOfMonth(year, month - 1);
    return {
      startDate: formatDateParts(start.year, start.month, 1),
      endDate: formatDateParts(year, month, lastDay),
      period: "MONTHLY",
    };
  }

  return {
    startDate: `${year}-01-01`,
    endDate: `${year}-12-31`,
    period: "MONTHLY",
  };
}

function buildQueryParams(
  filters: AnalyticsFilterState,
  extra?: Record<string, string>
): string {
  const params = new URLSearchParams();
  if (filters.startDate) params.set("startDate", filters.startDate);
  if (filters.endDate) params.set("endDate", filters.endDate);
  if (filters.walletId !== "ALL") params.set("walletId", filters.walletId);
  if (filters.categoryId !== "ALL") params.set("categoryId", filters.categoryId);
  if (extra) {
    for (const [key, value] of Object.entries(extra)) {
      params.set(key, value);
    }
  }
  return params.toString();
}

async function fetchJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(url, { signal, cache: "no-store" });
  const body = (await res.json()) as ApiEnvelope<T>;
  if (!res.ok || !body.success || body.data === undefined) {
    throw new Error(body.error?.message || "ไม่สามารถโหลดข้อมูลวิเคราะห์ได้");
  }
  return body.data;
}

export function AnalyticsWorkspace({
  anchorDateKey,
  initialData,
  wallets,
  categories,
}: AnalyticsWorkspaceProps) {
  const defaultRange = computePresetRange("THIS_MONTH", anchorDateKey);

  const [filters, setFilters] = useState<AnalyticsFilterState>({
    preset: "THIS_MONTH",
    startDate: initialData.overview.period.startDate || defaultRange.startDate,
    endDate: initialData.overview.period.endDate || defaultRange.endDate,
    period: initialData.incomeExpense.period,
    walletId: "ALL",
    categoryId: "ALL",
  });

  const [data, setData] = useState<AnalyticsInitialData>(initialData);
  const [isLoading, setIsLoading] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const loadAnalytics = useCallback(async (nextFilters: AnalyticsFilterState) => {
    if (
      nextFilters.startDate &&
      nextFilters.endDate &&
      Date.parse(nextFilters.startDate) > Date.parse(nextFilters.endDate)
    ) {
      setErrorMessage("วันที่สิ้นสุดต้องไม่น้อยกว่าวันที่เริ่มต้น");
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setIsLoading(true);
    setErrorMessage(null);

    try {
      const baseQs = buildQueryParams(nextFilters);
      const periodQs = buildQueryParams(nextFilters, {
        period: nextFilters.period,
      });

      const [
        overview,
        incomeExpense,
        expensesByCategory,
        incomeByCategory,
        cashFlow,
        trends,
      ] = await Promise.all([
        fetchJson<AnalyticsOverviewDto>(
          `/api/v1/analytics/overview?${baseQs}`,
          controller.signal
        ),
        fetchJson<AnalyticsIncomeExpenseDto>(
          `/api/v1/analytics/income-expense?${periodQs}`,
          controller.signal
        ),
        fetchJson<AnalyticsCategoryBreakdownDto>(
          `/api/v1/analytics/expenses-by-category?${baseQs}`,
          controller.signal
        ),
        fetchJson<AnalyticsCategoryBreakdownDto>(
          `/api/v1/analytics/income-by-category?${baseQs}`,
          controller.signal
        ),
        fetchJson<AnalyticsCashFlowDto>(
          `/api/v1/analytics/cash-flow?${periodQs}`,
          controller.signal
        ),
        fetchJson<AnalyticsTrendsDto>(
          `/api/v1/analytics/trends?${baseQs}`,
          controller.signal
        ),
      ]);

      setData({
        overview,
        incomeExpense,
        expensesByCategory,
        incomeByCategory,
        cashFlow,
        trends,
      });
    } catch (error) {
      if ((error as Error).name === "AbortError") {
        return;
      }
      const message =
        error instanceof Error
          ? error.message
          : "เกิดข้อผิดพลาดในการโหลดข้อมูลวิเคราะห์";
      setErrorMessage(message);
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const applyFilters = useCallback(
    (nextFilters: AnalyticsFilterState) => {
      setFilters(nextFilters);
      void loadAnalytics(nextFilters);
    },
    [loadAnalytics]
  );

  const handlePresetChange = (preset: AnalyticsDatePreset) => {
    if (preset === "CUSTOM") {
      setFilters((prev) => ({ ...prev, preset: "CUSTOM" }));
      return;
    }
    const range = computePresetRange(preset, anchorDateKey);
    applyFilters({
      ...filters,
      preset,
      startDate: range.startDate,
      endDate: range.endDate,
      period: range.period,
    });
  };

  const handleDateChange = (field: "startDate" | "endDate", value: string) => {
    const nextFilters: AnalyticsFilterState = {
      ...filters,
      preset: "CUSTOM",
      [field]: value,
    };
    applyFilters(nextFilters);
  };

  const handlePeriodChange = (period: AnalyticsPeriod) => {
    applyFilters({ ...filters, period });
  };

  const handleWalletChange = (walletId: string) => {
    applyFilters({ ...filters, walletId });
  };

  const handleCategoryChange = (categoryId: string) => {
    applyFilters({ ...filters, categoryId });
  };

  const handleReset = () => {
    const range = computePresetRange("THIS_MONTH", anchorDateKey);
    applyFilters({
      preset: "THIS_MONTH",
      startDate: range.startDate,
      endDate: range.endDate,
      period: range.period,
      walletId: "ALL",
      categoryId: "ALL",
    });
  };

  const handleExport = async (reportType: AnalyticsReportType) => {
    setIsExporting(true);
    try {
      const qs = buildQueryParams(filters, {
        reportType,
        period: filters.period,
      });
      const response = await fetch(`/api/v1/analytics/export?${qs}`, {
        cache: "no-store",
      });
      if (!response.ok) {
        let message = "ไม่สามารถส่งออกรายงาน CSV ได้";
        try {
          const errJson = (await response.json()) as ApiEnvelope<unknown>;
          if (errJson.error?.message) message = errJson.error.message;
        } catch {
          // ignore non-JSON body
        }
        throw new Error(message);
      }

      const blob = await response.blob();
      const disposition = response.headers.get("Content-Disposition") ?? "";
      const filenameMatch = /filename="([^"]+)"/.exec(disposition);
      const filename =
        filenameMatch?.[1] ??
        `analytics-${reportType}_${filters.startDate}_${filters.endDate}.csv`;

      const downloadUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(downloadUrl);

      toast.success("ดาวน์โหลดรายงาน CSV สำเร็จ");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "ไม่สามารถส่งออกรายงาน CSV ได้"
      );
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="รายงานและวิเคราะห์การเงิน"
        description="วิเคราะห์รายรับ-รายจ่าย สัดส่วนหมวดหมู่ กระแสเงินสด และส่งออกรายงาน CSV"
      />

      <AnalyticsFilterBar
        filters={filters}
        wallets={wallets}
        categories={categories}
        isLoading={isLoading}
        isExporting={isExporting}
        onPresetChange={handlePresetChange}
        onDateChange={handleDateChange}
        onPeriodChange={handlePeriodChange}
        onWalletChange={handleWalletChange}
        onCategoryChange={handleCategoryChange}
        onReset={handleReset}
        onExport={handleExport}
      />

      {errorMessage ? (
        <ErrorState
          title="ไม่สามารถโหลดข้อมูลวิเคราะห์ได้"
          message={errorMessage}
          onRetry={() => void loadAnalytics(filters)}
        />
      ) : null}

      <div
        className={`space-y-6 transition-opacity ${
          isLoading ? "opacity-60" : "opacity-100"
        }`}
      >
        <AnalyticsOverviewCards data={data.overview} />

        <div className="grid gap-6 xl:grid-cols-2">
          <IncomeExpenseCharts data={data.incomeExpense} />
          <CashFlowTrendChart data={data.cashFlow} />
        </div>

        <div className="grid gap-6 xl:grid-cols-2">
          <CategoryBreakdownChart
            expenses={data.expensesByCategory}
            income={data.incomeByCategory}
          />
          <TrendComparisonCard data={data.trends} />
        </div>
      </div>
    </div>
  );
}
