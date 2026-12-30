"use client";

import { useState } from "react";
import { BarChart3 } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { EmptyState } from "@/components/shared/empty-state";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { compareDecimal, formatCurrency, ZERO } from "@/lib/decimal";
import type { AnalyticsIncomeExpenseDto } from "@/features/analytics/types";

interface IncomeExpenseChartsProps {
  data: AnalyticsIncomeExpenseDto;
}

type ChartViewMode = "COMPARE" | "INCOME" | "EXPENSE";

interface ChartDatum {
  key: string;
  label: string;
  incomeNum: number;
  expenseNum: number;
  incomeStr: string;
  expenseStr: string;
  netStr: string;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: ChartDatum }>;
  currency: string;
  mode: ChartViewMode;
}

function IncomeExpenseTooltip({
  active,
  payload,
  currency,
  mode,
}: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  const datum = payload[0]?.payload;
  if (!datum) {
    return null;
  }

  const netCmp = compareDecimal(datum.netStr, ZERO);

  return (
    <div className="rounded-lg border border-border bg-popover p-3 text-xs text-popover-foreground shadow-md">
      <p className="mb-2 font-semibold text-foreground">{datum.label}</p>
      <div className="space-y-1 tabular-nums">
        {mode !== "EXPENSE" ? (
          <div className="flex items-center justify-between gap-4">
            <span className="text-muted-foreground">รายรับ</span>
            <span className="font-medium text-emerald-600 dark:text-emerald-400">
              +{formatCurrency(datum.incomeStr, currency)}
            </span>
          </div>
        ) : null}
        {mode !== "INCOME" ? (
          <div className="flex items-center justify-between gap-4">
            <span className="text-muted-foreground">รายจ่าย</span>
            <span className="font-medium text-destructive">
              -{formatCurrency(datum.expenseStr, currency)}
            </span>
          </div>
        ) : null}
        {mode === "COMPARE" ? (
          <div className="flex items-center justify-between gap-4 border-t border-border pt-1">
            <span className="font-medium text-foreground">สุทธิ</span>
            <span
              className={`font-semibold ${
                netCmp > 0
                  ? "text-emerald-600 dark:text-emerald-400"
                  : netCmp < 0
                    ? "text-destructive"
                    : "text-foreground"
              }`}
            >
              {netCmp > 0 ? "+" : ""}
              {formatCurrency(datum.netStr, currency)}
            </span>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function formatCompactYAxis(value: number): string {
  if (Math.abs(value) >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(1)}M`;
  }
  if (Math.abs(value) >= 1_000) {
    return `${(value / 1_000).toFixed(0)}k`;
  }
  return String(value);
}

const PERIOD_LABELS = {
  DAILY: "รายวัน",
  MONTHLY: "รายเดือน",
  YEARLY: "รายปี",
} as const;

export function IncomeExpenseCharts({ data }: IncomeExpenseChartsProps) {
  const [mode, setMode] = useState<ChartViewMode>("COMPARE");

  const hasIncome = compareDecimal(data.totals.income, ZERO) > 0;
  const hasExpense = compareDecimal(data.totals.expense, ZERO) > 0;
  const hasActivity =
    mode === "INCOME"
      ? hasIncome
      : mode === "EXPENSE"
        ? hasExpense
        : hasIncome || hasExpense;

  const chartData: ChartDatum[] = data.items.map((item) => ({
    key: item.key,
    label: item.label,
    incomeNum: Number(item.income),
    expenseNum: Number(item.expense),
    incomeStr: item.income,
    expenseStr: item.expense,
    netStr: item.net,
  }));

  return (
    <Card className="flex flex-col">
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle>เปรียบเทียบรายรับและรายจ่าย</CardTitle>
          <CardDescription>
            มุมมอง{PERIOD_LABELS[data.period]} (ไม่รวมการโอนเงินระหว่างกระเป๋า)
          </CardDescription>
        </div>
        <Tabs
          value={mode}
          onValueChange={(value) => setMode(value as ChartViewMode)}
        >
          <TabsList className="h-8">
            <TabsTrigger value="COMPARE" className="text-xs">
              เปรียบเทียบ
            </TabsTrigger>
            <TabsTrigger value="INCOME" className="text-xs">
              รายรับ
            </TabsTrigger>
            <TabsTrigger value="EXPENSE" className="text-xs">
              รายจ่าย
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </CardHeader>
      <CardContent className="flex-1">
        {!hasActivity ? (
          <EmptyState
            icon={BarChart3}
            title="ยังไม่มีข้อมูลในช่วงเวลาที่เลือก"
            description="ลองปรับช่วงวันที่หรือตัวกรองเพื่อดูสถิติรายรับและรายจ่าย"
          />
        ) : (
          <div
            className="h-[300px] w-full"
            role="img"
            aria-label={`กราฟเปรียบเทียบรายรับรวม ${formatCurrency(data.totals.income, data.currency)} และรายจ่ายรวม ${formatCurrency(data.totals.expense, data.currency)}`}
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="var(--border)"
                />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                  tickLine={false}
                  axisLine={false}
                  minTickGap={16}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={formatCompactYAxis}
                />
                <Tooltip
                  cursor={{ fill: "var(--muted)", opacity: 0.45 }}
                  content={
                    <IncomeExpenseTooltip currency={data.currency} mode={mode} />
                  }
                />
                <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
                {mode !== "EXPENSE" ? (
                  <Bar
                    dataKey="incomeNum"
                    name="รายรับ"
                    fill="#059669"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={32}
                  />
                ) : null}
                {mode !== "INCOME" ? (
                  <Bar
                    dataKey="expenseNum"
                    name="รายจ่าย"
                    fill="var(--destructive)"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={32}
                  />
                ) : null}
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
