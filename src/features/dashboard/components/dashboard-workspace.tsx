"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Plus, Settings } from "lucide-react";
import { ErrorState } from "@/components/shared/error-state";
import { StatCardsSkeleton } from "@/components/shared/loading-skeleton";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { BudgetOverviewWidget } from "@/features/dashboard/components/budget-overview-widget";
import { CashFlowChart } from "@/features/dashboard/components/cash-flow-chart";
import { DashboardDateFilter } from "@/features/dashboard/components/dashboard-date-filter";
import { DashboardSummaryCards } from "@/features/dashboard/components/dashboard-summary-cards";
import { ExpenseCategoryChart } from "@/features/dashboard/components/expense-category-chart";
import { RecentTransactionsWidget } from "@/features/dashboard/components/recent-transactions-widget";
import { SavingsOverviewWidget } from "@/features/dashboard/components/savings-overview-widget";
import { WalletOverviewWidget } from "@/features/dashboard/components/wallet-overview-widget";
import {
  getPresetDateRange,
  type DashboardBudgetOverviewDto,
  type DashboardCashFlowDto,
  type DashboardDatePreset,
  type DashboardExpenseBreakdownDto,
  type DashboardFilterState,
  type DashboardInitialData,
  type DashboardRecentTransactionDto,
  type DashboardSavingsOverviewDto,
  type DashboardSummaryDto,
} from "@/features/dashboard/types";
import type { DashboardWalletSummaryItem } from "@/server/services/dashboard.service";

interface DashboardWorkspaceProps {
  userDisplayName: string;
  anchorDateKey: string;
  initialData: DashboardInitialData;
}

interface ApiEnvelope<T> {
  success: boolean;
  data?: T;
  error?: { message?: string };
}

async function fetchJson<T>(url: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(url, {
    method: "GET",
    cache: "no-store",
    signal,
  });

  const payload = (await response.json()) as ApiEnvelope<T>;
  if (!response.ok || !payload.success || payload.data === undefined) {
    throw new Error(
      payload.error?.message || "ไม่สามารถโหลดข้อมูลแดชบอร์ดได้ กรุณาลองใหม่อีกครั้ง"
    );
  }
  return payload.data;
}

export function DashboardWorkspace({
  userDisplayName,
  anchorDateKey,
  initialData,
}: DashboardWorkspaceProps) {
  const [data, setData] = useState<DashboardInitialData>(initialData);
  const [allWallets, setAllWallets] = useState<DashboardWalletSummaryItem[]>(
    initialData.summary.wallets
  );
  const [filter, setFilter] = useState<DashboardFilterState>({
    preset: "this_month",
    startDate: initialData.summary.period.startDate,
    endDate: initialData.summary.period.endDate,
    walletId: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);

  const loadDashboard = useCallback(async (nextFilter: DashboardFilterState) => {
    if (
      nextFilter.startDate &&
      nextFilter.endDate &&
      nextFilter.startDate > nextFilter.endDate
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
      const baseParams = new URLSearchParams();
      if (nextFilter.startDate) baseParams.set("startDate", nextFilter.startDate);
      if (nextFilter.endDate) baseParams.set("endDate", nextFilter.endDate);
      if (nextFilter.walletId) baseParams.set("walletId", nextFilter.walletId);

      const budgetParams = new URLSearchParams();
      if (nextFilter.startDate) budgetParams.set("startDate", nextFilter.startDate);
      if (nextFilter.endDate) budgetParams.set("endDate", nextFilter.endDate);

      const qs = baseParams.toString();
      const budgetQs = budgetParams.toString();

      const [
        summary,
        cashFlow,
        recentTransactions,
        expenseBreakdown,
        budgetOverview,
        savingsOverview,
      ] = await Promise.all([
        fetchJson<DashboardSummaryDto>(
          `/api/v1/dashboard/summary?${qs}`,
          controller.signal
        ),
        fetchJson<DashboardCashFlowDto>(
          `/api/v1/dashboard/cash-flow?${qs}`,
          controller.signal
        ),
        fetchJson<DashboardRecentTransactionDto[]>(
          `/api/v1/dashboard/recent-transactions?${qs}&limit=5`,
          controller.signal
        ),
        fetchJson<DashboardExpenseBreakdownDto>(
          `/api/v1/dashboard/expense-breakdown?${qs}&limit=8`,
          controller.signal
        ),
        fetchJson<DashboardBudgetOverviewDto>(
          `/api/v1/dashboard/budget-overview?${budgetQs}&limit=5`,
          controller.signal
        ),
        fetchJson<DashboardSavingsOverviewDto>(
          `/api/v1/dashboard/savings-overview?limit=5`,
          controller.signal
        ),
      ]);

      setData({
        summary,
        cashFlow,
        recentTransactions,
        expenseBreakdown,
        budgetOverview,
        savingsOverview,
      });

      if (!nextFilter.walletId) {
        setAllWallets(summary.wallets);
      }
    } catch (err) {
      if ((err as Error).name === "AbortError") {
        return;
      }
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "เกิดข้อผิดพลาดในการโหลดข้อมูลแดชบอร์ด"
      );
    } finally {
      if (abortRef.current === controller) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const handlePresetChange = (preset: DashboardDatePreset) => {
    if (preset === "custom") {
      setFilter((prev) => ({ ...prev, preset: "custom" }));
      return;
    }
    const range = getPresetDateRange(preset, anchorDateKey);
    const nextFilter: DashboardFilterState = {
      ...filter,
      preset,
      startDate: range.startDate,
      endDate: range.endDate,
    };
    setFilter(nextFilter);
    void loadDashboard(nextFilter);
  };

  const handleCustomDateChange = (
    field: "startDate" | "endDate",
    value: string
  ) => {
    const nextFilter: DashboardFilterState = {
      ...filter,
      preset: "custom",
      [field]: value,
    };
    setFilter(nextFilter);
    if (nextFilter.startDate && nextFilter.endDate) {
      void loadDashboard(nextFilter);
    }
  };

  const handleWalletChange = (walletId: string) => {
    const nextFilter: DashboardFilterState = {
      ...filter,
      walletId,
    };
    setFilter(nextFilter);
    void loadDashboard(nextFilter);
  };

  const handleRefresh = () => {
    void loadDashboard(filter);
  };

  return (
    <div className="space-y-6" aria-busy={isLoading}>
      <PageHeader
        title={`สวัสดี, ${userDisplayName}`}
        description="ภาพรวมสถานะทางการเงิน กระแสเงินสด และกิจกรรมล่าสุดของคุณ"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button asChild size="sm">
              <Link href="/transactions">
                <Plus className="mr-1.5 size-4" aria-hidden="true" />
                บันทึกรายการ
              </Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link href="/settings">
                <Settings className="mr-1.5 size-4" aria-hidden="true" />
                ตั้งค่าบัญชี
              </Link>
            </Button>
          </div>
        }
      />

      <DashboardDateFilter
        filter={filter}
        wallets={allWallets}
        isLoading={isLoading}
        onPresetChange={handlePresetChange}
        onCustomDateChange={handleCustomDateChange}
        onWalletChange={handleWalletChange}
        onRefresh={handleRefresh}
      />

      {errorMessage ? (
        <ErrorState
          title="ไม่สามารถอัปเดตข้อมูลแดชบอร์ดได้"
          message={errorMessage}
          onRetry={handleRefresh}
        />
      ) : null}

      {isLoading ? (
        <div className="space-y-6">
          <StatCardsSkeleton count={4} />
          <div className="grid gap-6 lg:grid-cols-3">
            <Skeleton className="h-[360px] rounded-xl lg:col-span-2" />
            <Skeleton className="h-[360px] rounded-xl" />
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            <Skeleton className="h-[320px] rounded-xl" />
            <Skeleton className="h-[320px] rounded-xl" />
          </div>
        </div>
      ) : (
        <>
          <DashboardSummaryCards summary={data.summary} />

          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <CashFlowChart data={data.cashFlow} />
            </div>
            <ExpenseCategoryChart data={data.expenseBreakdown} />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <RecentTransactionsWidget transactions={data.recentTransactions} />
            <WalletOverviewWidget
              wallets={data.summary.wallets}
              totalBalance={data.summary.totalBalance}
              currency={data.summary.currency}
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <BudgetOverviewWidget data={data.budgetOverview} />
            <SavingsOverviewWidget data={data.savingsOverview} />
          </div>
        </>
      )}
    </div>
  );
}
