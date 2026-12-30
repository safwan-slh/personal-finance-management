"use client";

import { ArrowRight, Minus, TrendingDown, TrendingUp } from "lucide-react";
import { FinanceIcon } from "@/components/shared/finance-icon";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { compareDecimal, formatCurrency, ZERO } from "@/lib/decimal";
import type {
  AnalyticsComparisonMetric,
  AnalyticsTrendsDto,
} from "@/features/analytics/types";

interface TrendComparisonCardProps {
  data: AnalyticsTrendsDto;
}

function MetricRow({
  label,
  metric,
  currency,
  invertSentiment = false,
}: {
  label: string;
  metric: AnalyticsComparisonMetric;
  currency: string;
  invertSentiment?: boolean;
}) {
  const deltaCmp = compareDecimal(metric.changeAmount, ZERO);
  const isIncrease = deltaCmp > 0;
  const isFavorable = invertSentiment ? deltaCmp <= 0 : deltaCmp >= 0;

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-muted/30 px-3 py-2.5">
      <div className="min-w-0">
        <p className="text-xs font-medium text-muted-foreground">{label}</p>
        <div className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground tabular-nums">
          <span>{formatCurrency(metric.previous, currency)}</span>
          <ArrowRight className="size-3 shrink-0" />
          <span className="font-semibold text-foreground">
            {formatCurrency(metric.current, currency)}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2 tabular-nums">
        <span
          className={`text-xs font-medium ${
            deltaCmp === 0
              ? "text-muted-foreground"
              : isFavorable
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-destructive"
          }`}
        >
          {isIncrease ? "+" : ""}
          {formatCurrency(metric.changeAmount, currency)}
        </span>
        {metric.changePercent !== null ? (
          <Badge
            variant="outline"
            className={`gap-0.5 text-[11px] ${
              deltaCmp === 0
                ? "text-muted-foreground"
                : isFavorable
                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                  : "border-destructive/30 bg-destructive/10 text-destructive"
            }`}
          >
            {deltaCmp > 0 ? (
              <TrendingUp className="size-3" />
            ) : deltaCmp < 0 ? (
              <TrendingDown className="size-3" />
            ) : (
              <Minus className="size-3" />
            )}
            {deltaCmp > 0 ? "+" : ""}
            {metric.changePercent}%
          </Badge>
        ) : (
          <Badge variant="secondary" className="text-[11px]">
            ใหม่
          </Badge>
        )}
      </div>
    </div>
  );
}

export function TrendComparisonCard({ data }: TrendComparisonCardProps) {
  const savingsDeltaCmp = compareDecimal(data.savingsRate.changePoints, ZERO);

  return (
    <Card className="flex flex-col">
      <CardHeader>
        <CardTitle>เปรียบเทียบแนวโน้มกับช่วงเวลาก่อนหน้า</CardTitle>
        <CardDescription className="tabular-nums">
          ช่วงปัจจุบัน ({data.period.startDate} ถึง {data.period.endDate}) เทียบกับ{" "}
          {data.previousPeriod.startDate} ถึง {data.previousPeriod.endDate}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="grid gap-2.5 sm:grid-cols-2">
          <MetricRow
            label="รายรับรวม"
            metric={data.income}
            currency={data.currency}
          />
          <MetricRow
            label="รายจ่ายรวม"
            metric={data.expense}
            currency={data.currency}
            invertSentiment
          />
          <MetricRow
            label="กระแสเงินสดสุทธิ"
            metric={data.netCashFlow}
            currency={data.currency}
          />
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-muted/30 px-3 py-2.5">
            <div>
              <p className="text-xs font-medium text-muted-foreground">
                อัตราการออมสุทธิ
              </p>
              <div className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground tabular-nums">
                <span>{data.savingsRate.previous}%</span>
                <ArrowRight className="size-3 shrink-0" />
                <span className="font-semibold text-foreground">
                  {data.savingsRate.current}%
                </span>
              </div>
            </div>
            <Badge
              variant="outline"
              className={`text-[11px] tabular-nums ${
                savingsDeltaCmp > 0
                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                  : savingsDeltaCmp < 0
                    ? "border-destructive/30 bg-destructive/10 text-destructive"
                    : "text-muted-foreground"
              }`}
            >
              {savingsDeltaCmp > 0 ? "+" : ""}
              {data.savingsRate.changePoints} จุด%
            </Badge>
          </div>
        </div>

        <div className="space-y-2.5">
          <h3 className="text-sm font-semibold text-foreground">
            หมวดหมู่รายจ่ายที่เปลี่ยนแปลงมากที่สุด
          </h3>
          {data.topExpenseChanges.length === 0 ? (
            <p className="rounded-lg border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
              ยังไม่มีข้อมูลรายจ่ายสำหรับเปรียบเทียบระหว่างสองช่วงเวลา
            </p>
          ) : (
            <ul className="divide-y divide-border rounded-lg border border-border">
              {data.topExpenseChanges.map((item, idx) => {
                const deltaCmp = compareDecimal(item.changeAmount, ZERO);
                return (
                  <li
                    key={`${item.categoryId ?? "uncategorized"}-${idx}`}
                    className="flex items-center justify-between gap-3 px-3 py-2.5 text-sm"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className="flex size-7 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground"
                        style={
                          item.color
                            ? {
                                backgroundColor: `${item.color}1A`,
                                color: item.color,
                              }
                            : undefined
                        }
                      >
                        <FinanceIcon
                          name={item.icon ?? "tag"}
                          className="size-3.5"
                        />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-medium text-foreground">
                          {item.categoryName}
                        </p>
                        <p className="text-xs text-muted-foreground tabular-nums">
                          {formatCurrency(item.previousAmount, data.currency)}{" "}
                          → {formatCurrency(item.currentAmount, data.currency)}
                        </p>
                      </div>
                    </div>

                    <div className="shrink-0 text-right tabular-nums">
                      <p
                        className={`text-xs font-semibold ${
                          deltaCmp > 0
                            ? "text-destructive"
                            : deltaCmp < 0
                              ? "text-emerald-600 dark:text-emerald-400"
                              : "text-muted-foreground"
                        }`}
                      >
                        {deltaCmp > 0 ? "+" : ""}
                        {formatCurrency(item.changeAmount, data.currency)}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {item.changePercent !== null
                          ? `${deltaCmp > 0 ? "+" : ""}${item.changePercent}%`
                          : "ใหม่ในช่วงนี้"}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
