"use client";

import {
  ArrowDownLeft,
  ArrowUpRight,
  Minus,
  PiggyBank,
  Scale,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { compareDecimal, formatCurrency, ZERO } from "@/lib/decimal";
import type {
  AnalyticsComparisonMetric,
  AnalyticsOverviewDto,
} from "@/features/analytics/types";

interface AnalyticsOverviewCardsProps {
  data: AnalyticsOverviewDto;
}

function ComparisonBadge({
  metric,
  invertSentiment = false,
}: {
  metric: AnalyticsComparisonMetric;
  invertSentiment?: boolean;
}) {
  if (metric.changePercent === null) {
    return (
      <Badge variant="secondary" className="gap-1 text-[11px] font-normal">
        เทียบช่วงก่อน: ใหม่
      </Badge>
    );
  }

  const cmp = compareDecimal(metric.changePercent, ZERO);
  if (cmp === 0) {
    return (
      <Badge
        variant="secondary"
        className="gap-1 text-[11px] font-normal tabular-nums"
      >
        <Minus className="size-3" />
        0.00%
      </Badge>
    );
  }

  const isPositive = cmp > 0;
  const isFavorable = invertSentiment ? !isPositive : isPositive;

  return (
    <Badge
      variant="outline"
      className={`gap-1 text-[11px] font-medium tabular-nums ${
        isFavorable
          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
          : "border-destructive/30 bg-destructive/10 text-destructive"
      }`}
    >
      {isPositive ? (
        <TrendingUp className="size-3" />
      ) : (
        <TrendingDown className="size-3" />
      )}
      {isPositive ? "+" : ""}
      {metric.changePercent}%
    </Badge>
  );
}

export function AnalyticsOverviewCards({ data }: AnalyticsOverviewCardsProps) {
  const netCmp = compareDecimal(data.netCashFlow, ZERO);
  const savingsCmp = compareDecimal(data.savingsRate, ZERO);

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            รายรับรวม
          </CardTitle>
          <span className="flex size-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <ArrowDownLeft className="size-4" />
          </span>
        </CardHeader>
        <CardContent className="space-y-2">
          <p className="text-2xl font-bold tracking-tight text-emerald-600 tabular-nums dark:text-emerald-400">
            +{formatCurrency(data.totalIncome, data.currency)}
          </p>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
            <span className="tabular-nums">
              เฉลี่ย {formatCurrency(data.averageDailyIncome, data.currency)}/วัน
            </span>
            <ComparisonBadge metric={data.comparison.income} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            รายจ่ายรวม
          </CardTitle>
          <span className="flex size-8 items-center justify-center rounded-lg bg-destructive/10 text-destructive">
            <ArrowUpRight className="size-4" />
          </span>
        </CardHeader>
        <CardContent className="space-y-2">
          <p className="text-2xl font-bold tracking-tight text-destructive tabular-nums">
            -{formatCurrency(data.totalExpense, data.currency)}
          </p>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
            <span className="tabular-nums">
              เฉลี่ย {formatCurrency(data.averageDailyExpense, data.currency)}/วัน
            </span>
            <ComparisonBadge metric={data.comparison.expense} invertSentiment />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            กระแสเงินสดสุทธิ
          </CardTitle>
          <span className="flex size-8 items-center justify-center rounded-lg bg-muted text-foreground">
            <Scale className="size-4" />
          </span>
        </CardHeader>
        <CardContent className="space-y-2">
          <p
            className={`text-2xl font-bold tracking-tight tabular-nums ${
              netCmp > 0
                ? "text-emerald-600 dark:text-emerald-400"
                : netCmp < 0
                  ? "text-destructive"
                  : "text-foreground"
            }`}
          >
            {netCmp > 0 ? "+" : ""}
            {formatCurrency(data.netCashFlow, data.currency)}
          </p>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
            <span className="tabular-nums">
              ทั้งหมด {data.transactionCount} รายการ
            </span>
            <ComparisonBadge metric={data.comparison.netCashFlow} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            อัตราการออมสุทธิ
          </CardTitle>
          <span className="flex size-8 items-center justify-center rounded-lg bg-muted text-foreground">
            <PiggyBank className="size-4" />
          </span>
        </CardHeader>
        <CardContent className="space-y-2">
          <p
            className={`text-2xl font-bold tracking-tight tabular-nums ${
              savingsCmp > 0
                ? "text-emerald-600 dark:text-emerald-400"
                : savingsCmp < 0
                  ? "text-destructive"
                  : "text-foreground"
            }`}
          >
            {data.savingsRate}%
          </p>
          <p className="text-xs text-muted-foreground tabular-nums">
            รายรับ {data.incomeCount} รายการ · รายจ่าย {data.expenseCount} รายการ
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
