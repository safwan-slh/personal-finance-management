"use client";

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
import { compareDecimal, formatCurrency, ZERO } from "@/lib/decimal";
import type { DashboardCashFlowDto } from "@/features/dashboard/types";

interface CashFlowChartProps {
  data: DashboardCashFlowDto;
}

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
}

function CashFlowTooltip({ active, payload, currency }: CustomTooltipProps) {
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
        <div className="flex items-center justify-between gap-4">
          <span className="text-muted-foreground">รายรับ</span>
          <span className="font-medium text-emerald-600 dark:text-emerald-400">
            +{formatCurrency(datum.incomeStr, currency)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-muted-foreground">รายจ่าย</span>
          <span className="font-medium text-destructive">
            -{formatCurrency(datum.expenseStr, currency)}
          </span>
        </div>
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

export function CashFlowChart({ data }: CashFlowChartProps) {
  const hasActivity =
    compareDecimal(data.totals.income, ZERO) > 0 ||
    compareDecimal(data.totals.expense, ZERO) > 0;

  const chartData: ChartDatum[] = data.points.map((point) => ({
    key: point.key,
    label: point.label,
    incomeNum: Number(point.income),
    expenseNum: Number(point.expense),
    incomeStr: point.income,
    expenseStr: point.expense,
    netStr: point.net,
  }));

  const granularityLabel = data.granularity === "day" ? "รายวัน" : "รายเดือน";

  return (
    <Card className="flex flex-col">
      <CardHeader>
        <CardTitle>รายรับเทียบกับรายจ่าย</CardTitle>
        <CardDescription>
          แสดงกระแสเงินสดแบบ{granularityLabel} (ไม่รวมการโอนเงินระหว่างกระเป๋า)
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-1">
        {!hasActivity ? (
          <EmptyState
            icon={BarChart3}
            title="ยังไม่มีข้อมูลกระแสเงินสดในช่วงเวลานี้"
            description="บันทึกรายรับหรือรายจ่ายเพื่อดูแนวโน้มเปรียบเทียบในกราฟ"
            actionLabel="ไปที่หน้ารายการธุรกรรม"
            actionHref="/transactions"
          />
        ) : (
          <div
            className="h-[280px] w-full"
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
                  content={<CashFlowTooltip currency={data.currency} />}
                />
                <Legend
                  wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }}
                />
                <Bar
                  dataKey="incomeNum"
                  name="รายรับ"
                  fill="#059669"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={32}
                />
                <Bar
                  dataKey="expenseNum"
                  name="รายจ่าย"
                  fill="var(--destructive)"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={32}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
