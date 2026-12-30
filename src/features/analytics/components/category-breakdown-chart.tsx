"use client";

import { useState } from "react";
import { PieChart as PieChartIcon } from "lucide-react";
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { EmptyState } from "@/components/shared/empty-state";
import { FinanceIcon } from "@/components/shared/finance-icon";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatCurrency } from "@/lib/decimal";
import type { AnalyticsCategoryBreakdownDto } from "@/features/analytics/types";

interface CategoryBreakdownChartProps {
  expenses: AnalyticsCategoryBreakdownDto;
  income: AnalyticsCategoryBreakdownDto;
}

const FALLBACK_CHART_COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
] as const;

interface PieDatum {
  categoryName: string;
  amountNum: number;
  amountStr: string;
  percentage: string;
  transactionCount: number;
  fill: string;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: PieDatum }>;
  currency: string;
  isExpense: boolean;
}

function CategoryTooltip({
  active,
  payload,
  currency,
  isExpense,
}: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  const datum = payload[0]?.payload;
  if (!datum) {
    return null;
  }

  return (
    <div className="rounded-lg border border-border bg-popover p-3 text-xs text-popover-foreground shadow-md">
      <p className="font-semibold text-foreground">{datum.categoryName}</p>
      <p
        className={`mt-1 font-medium tabular-nums ${
          isExpense
            ? "text-destructive"
            : "text-emerald-600 dark:text-emerald-400"
        }`}
      >
        {isExpense ? "-" : "+"}
        {formatCurrency(datum.amountStr, currency)} ({datum.percentage}%)
      </p>
      <p className="mt-0.5 text-muted-foreground tabular-nums">
        {datum.transactionCount} รายการ
      </p>
    </div>
  );
}

export function CategoryBreakdownChart({
  expenses,
  income,
}: CategoryBreakdownChartProps) {
  const [tab, setTab] = useState<"EXPENSE" | "INCOME">("EXPENSE");
  const activeData = tab === "EXPENSE" ? expenses : income;
  const isExpense = tab === "EXPENSE";

  const chartData: PieDatum[] = activeData.items.map((item, idx) => ({
    categoryName: item.categoryName,
    amountNum: Number(item.amount),
    amountStr: item.amount,
    percentage: item.percentage,
    transactionCount: item.transactionCount,
    fill:
      item.color || FALLBACK_CHART_COLORS[idx % FALLBACK_CHART_COLORS.length],
  }));

  return (
    <Card className="flex flex-col">
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle>สัดส่วนตามหมวดหมู่</CardTitle>
          <CardDescription>
            {isExpense ? "รายจ่ายรวม" : "รายรับรวม"}{" "}
            <span className="font-medium text-foreground tabular-nums">
              {formatCurrency(activeData.totalAmount, activeData.currency)}
            </span>{" "}
            ({activeData.totalTransactions} รายการ)
          </CardDescription>
        </div>
        <Tabs
          value={tab}
          onValueChange={(value) => setTab(value as "EXPENSE" | "INCOME")}
        >
          <TabsList className="h-8">
            <TabsTrigger value="EXPENSE" className="text-xs">
              รายจ่าย
            </TabsTrigger>
            <TabsTrigger value="INCOME" className="text-xs">
              รายรับ
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </CardHeader>
      <CardContent className="flex-1">
        {activeData.items.length === 0 ? (
          <EmptyState
            icon={PieChartIcon}
            title={`ยังไม่มีข้อมูล${isExpense ? "รายจ่าย" : "รายรับ"}ในช่วงเวลานี้`}
            description="เมื่อมีการบันทึกรายการ ระบบจะวิเคราะห์สัดส่วนแต่ละหมวดหมู่ให้โดยอัตโนมัติ"
          />
        ) : (
          <div className="grid gap-6 md:grid-cols-5 md:items-center">
            <div
              className="h-[220px] w-full md:col-span-2"
              role="img"
              aria-label={`กราฟวงกลมแสดงสัดส่วน${isExpense ? "รายจ่าย" : "รายรับ"}รวม ${formatCurrency(activeData.totalAmount, activeData.currency)}`}
            >
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    dataKey="amountNum"
                    nameKey="categoryName"
                    cx="50%"
                    cy="50%"
                    innerRadius={56}
                    outerRadius={88}
                    paddingAngle={2}
                    stroke="var(--card)"
                    strokeWidth={2}
                  >
                    {chartData.map((entry, idx) => (
                      <Cell
                        key={`${entry.categoryName}-${idx}`}
                        fill={entry.fill}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    content={
                      <CategoryTooltip
                        currency={activeData.currency}
                        isExpense={isExpense}
                      />
                    }
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <ul
              className="space-y-3 md:col-span-3"
              aria-label={`รายละเอียด${isExpense ? "รายจ่าย" : "รายรับ"}ตามหมวดหมู่`}
            >
              {activeData.items.map((item, idx) => {
                const dotColor =
                  item.color ||
                  FALLBACK_CHART_COLORS[idx % FALLBACK_CHART_COLORS.length];
                return (
                  <li
                    key={`${item.categoryId ?? "uncategorized"}-${idx}`}
                    className="space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2 text-sm">
                      <div className="flex min-w-0 items-center gap-2">
                        <span
                          className="size-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: dotColor }}
                          aria-hidden="true"
                        />
                        <FinanceIcon
                          name={item.icon ?? "tag"}
                          className="size-3.5 shrink-0 text-muted-foreground"
                        />
                        <span className="truncate font-medium text-foreground">
                          {item.categoryName}
                        </span>
                        <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                          ({item.transactionCount})
                        </span>
                      </div>
                      <div className="flex shrink-0 items-center gap-2 tabular-nums">
                        <span className="text-xs text-muted-foreground">
                          {item.percentage}%
                        </span>
                        <span
                          className={`font-medium ${
                            isExpense
                              ? "text-destructive"
                              : "text-emerald-600 dark:text-emerald-400"
                          }`}
                        >
                          {isExpense ? "-" : "+"}
                          {formatCurrency(item.amount, activeData.currency)}
                        </span>
                      </div>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${Math.min(100, Math.max(0, Number(item.percentage)))}%`,
                          backgroundColor: dotColor,
                        }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
