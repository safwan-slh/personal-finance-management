"use client";

import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  TrendingDown,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { compareDecimal, formatCurrency, ZERO } from "@/lib/decimal";
import {
  formatThaiDate,
  type DashboardSummaryDto,
} from "@/features/dashboard/types";

interface DashboardSummaryCardsProps {
  summary: DashboardSummaryDto;
}

export function DashboardSummaryCards({ summary }: DashboardSummaryCardsProps) {
  const netCmp = compareDecimal(summary.netCashFlow, ZERO);
  const isNetPositive = netCmp > 0;
  const isNetNegative = netCmp < 0;

  const periodText = `${formatThaiDate(summary.period.startDate)} – ${formatThaiDate(summary.period.endDate)}`;

  const formattedNet = isNetPositive
    ? `+${formatCurrency(summary.netCashFlow, summary.currency)}`
    : formatCurrency(summary.netCashFlow, summary.currency);

  return (
    <section
      aria-label="สรุปภาพรวมทางการเงิน"
      className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
    >
      {/* Total Balance */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            ยอดเงินคงเหลือรวม
          </CardTitle>
          <Wallet className="size-4 text-primary" aria-hidden="true" />
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-bold tracking-tight text-foreground tabular-nums">
            {formatCurrency(summary.totalBalance, summary.currency)}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {summary.activeWalletCount > 0
              ? `จาก ${summary.activeWalletCount} กระเป๋าเงินที่ใช้งานอยู่`
              : "ยังไม่มีกระเป๋าเงินที่ใช้งานอยู่"}
          </p>
        </CardContent>
      </Card>

      {/* Income Summary */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            รายรับรวม
          </CardTitle>
          <ArrowDownLeft
            className="size-4 text-emerald-600 dark:text-emerald-400"
            aria-hidden="true"
          />
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-bold tracking-tight text-emerald-600 dark:text-emerald-400 tabular-nums">
            +{formatCurrency(summary.totalIncome, summary.currency)}
          </p>
          <p className="mt-1 truncate text-xs text-muted-foreground" title={periodText}>
            ช่วง {periodText}
          </p>
        </CardContent>
      </Card>

      {/* Expense Summary */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            รายจ่ายรวม
          </CardTitle>
          <ArrowUpRight
            className="size-4 text-destructive"
            aria-hidden="true"
          />
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-bold tracking-tight text-destructive tabular-nums">
            -{formatCurrency(summary.totalExpense, summary.currency)}
          </p>
          <p className="mt-1 truncate text-xs text-muted-foreground" title={periodText}>
            ไม่รวมรายการโอนเงินระหว่างกระเป๋า
          </p>
        </CardContent>
      </Card>

      {/* Net Cash Flow */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            กระแสเงินสดสุทธิ
          </CardTitle>
          {isNetPositive ? (
            <TrendingUp
              className="size-4 text-emerald-600 dark:text-emerald-400"
              aria-hidden="true"
            />
          ) : isNetNegative ? (
            <TrendingDown
              className="size-4 text-destructive"
              aria-hidden="true"
            />
          ) : (
            <ArrowLeftRight
              className="size-4 text-blue-600 dark:text-blue-400"
              aria-hidden="true"
            />
          )}
        </CardHeader>
        <CardContent>
          <p
            className={`text-2xl font-bold tracking-tight tabular-nums ${
              isNetPositive
                ? "text-emerald-600 dark:text-emerald-400"
                : isNetNegative
                  ? "text-destructive"
                  : "text-foreground"
            }`}
          >
            {formattedNet}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {isNetPositive
              ? "รายรับมากกว่ารายจ่ายในช่วงที่เลือก"
              : isNetNegative
                ? "รายจ่ายมากกว่ารายรับในช่วงที่เลือก"
                : "รายรับและรายจ่ายสมดุลกัน"}
          </p>
        </CardContent>
      </Card>
    </section>
  );
}
