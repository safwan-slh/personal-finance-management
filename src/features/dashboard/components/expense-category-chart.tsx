"use client";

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
import { formatCurrency } from "@/lib/decimal";
import type { DashboardExpenseBreakdownDto } from "@/features/dashboard/types";

interface ExpenseCategoryChartProps {
  data: DashboardExpenseBreakdownDto;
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

interface CustomPieTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: PieDatum }>;
  currency: string;
}

function ExpenseTooltip({ active, payload, currency }: CustomPieTooltipProps) {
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
      <p className="mt-1 font-medium text-destructive tabular-nums">
        {formatCurrency(datum.amountStr, currency)} ({datum.percentage}%)
      </p>
      <p className="mt-0.5 text-muted-foreground tabular-nums">
        {datum.transactionCount} รายการ
      </p>
    </div>
  );
}

export function ExpenseCategoryChart({ data }: ExpenseCategoryChartProps) {
  const chartData: PieDatum[] = data.items.map((item, idx) => ({
    categoryName: item.categoryName,
    amountNum: Number(item.amount),
    amountStr: item.amount,
    percentage: item.percentage,
    transactionCount: item.transactionCount,
    fill:
      item.color ||
      FALLBACK_CHART_COLORS[idx % FALLBACK_CHART_COLORS.length],
  }));

  return (
    <Card className="flex flex-col">
      <CardHeader>
        <CardTitle>สัดส่วนรายจ่ายตามหมวดหมู่</CardTitle>
        <CardDescription>
          รายจ่ายรวม{" "}
          <span className="font-medium text-foreground tabular-nums">
            {formatCurrency(data.totalExpense, data.currency)}
          </span>
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-1">
        {data.items.length === 0 ? (
          <EmptyState
            icon={PieChartIcon}
            title="ยังไม่มีรายจ่ายในช่วงเวลานี้"
            description="เมื่อมีการบันทึกรายจ่าย ระบบจะสรุปสัดส่วนแต่ละหมวดหมู่ให้อัตโนมัติ"
          />
        ) : (
          <div className="space-y-4">
            <div
              className="h-[200px] w-full"
              role="img"
              aria-label={`กราฟวงกลมแสดงสัดส่วนรายจ่ายรวม ${formatCurrency(data.totalExpense, data.currency)} แบ่งเป็น ${data.items.length} หมวดหมู่`}
            >
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    dataKey="amountNum"
                    nameKey="categoryName"
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={82}
                    paddingAngle={2}
                    stroke="var(--card)"
                    strokeWidth={2}
                  >
                    {chartData.map((entry, idx) => (
                      <Cell key={`${entry.categoryName}-${idx}`} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip content={<ExpenseTooltip currency={data.currency} />} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <ul className="space-y-2" aria-label="รายละเอียดรายจ่ายตามหมวดหมู่">
              {data.items.map((item, idx) => {
                const dotColor =
                  item.color ||
                  FALLBACK_CHART_COLORS[idx % FALLBACK_CHART_COLORS.length];
                return (
                  <li
                    key={`${item.categoryId ?? "uncategorized"}-${idx}`}
                    className="flex items-center justify-between gap-2 text-sm"
                  >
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
                      <span className="truncate text-foreground">
                        {item.categoryName}
                      </span>
                    </div>
                    <div className="flex shrink-0 items-center gap-2 tabular-nums">
                      <span className="text-xs text-muted-foreground">
                        {item.percentage}%
                      </span>
                      <span className="font-medium text-foreground">
                        {formatCurrency(item.amount, data.currency)}
                      </span>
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
