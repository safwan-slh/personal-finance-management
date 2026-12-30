"use client";

import { Activity } from "lucide-react";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ReferenceLine,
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
import type { AnalyticsCashFlowDto } from "@/features/analytics/types";

interface CashFlowTrendChartProps {
  data: AnalyticsCashFlowDto;
}

interface CashFlowDatum {
  key: string;
  label: string;
  netNum: number;
  cumulativeNum: number;
  netStr: string;
  cumulativeStr: string;
  incomeStr: string;
  expenseStr: string;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: CashFlowDatum }>;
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
  const cumCmp = compareDecimal(datum.cumulativeStr, ZERO);

  return (
    <div className="rounded-lg border border-border bg-popover p-3 text-xs text-popover-foreground shadow-md">
      <p className="mb-2 font-semibold text-foreground">{datum.label}</p>
      <div className="space-y-1 tabular-nums">
        <div className="flex items-center justify-between gap-4">
          <span className="text-muted-foreground">กระแสเงินสดสุทธิ</span>
          <span
            className={`font-medium ${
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
        <div className="flex items-center justify-between gap-4 border-t border-border pt-1">
          <span className="font-medium text-foreground">ยอดสะสมสุทธิ</span>
          <span
            className={`font-semibold ${
              cumCmp > 0
                ? "text-emerald-600 dark:text-emerald-400"
                : cumCmp < 0
                  ? "text-destructive"
                  : "text-foreground"
            }`}
          >
            {cumCmp > 0 ? "+" : ""}
            {formatCurrency(datum.cumulativeStr, currency)}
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

export function CashFlowTrendChart({ data }: CashFlowTrendChartProps) {
  const hasActivity =
    compareDecimal(data.totals.income, ZERO) > 0 ||
    compareDecimal(data.totals.expense, ZERO) > 0;

  const chartData: CashFlowDatum[] = data.points.map((point) => ({
    key: point.key,
    label: point.label,
    netNum: Number(point.net),
    cumulativeNum: Number(point.cumulativeNet),
    netStr: point.net,
    cumulativeStr: point.cumulativeNet,
    incomeStr: point.income,
    expenseStr: point.expense,
  }));

  return (
    <Card className="flex flex-col">
      <CardHeader>
        <CardTitle>กระแสเงินสดสุทธิและยอดสะสม</CardTitle>
        <CardDescription>
          ติดตามกระแสเงินสดสุทธิในแต่ละงวดเทียบกับแนวโน้มยอดสะสมตลอดช่วงเวลา
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-1">
        {!hasActivity ? (
          <EmptyState
            icon={Activity}
            title="ยังไม่มีข้อมูลกระแสเงินสดในช่วงเวลานี้"
            description="บันทึกรายรับและรายจ่ายเพื่อติดตามแนวโน้มกระแสเงินสดสะสม"
          />
        ) : (
          <div
            className="h-[300px] w-full"
            role="img"
            aria-label={`กราฟกระแสเงินสดสุทธิรวม ${formatCurrency(data.totals.net, data.currency)}`}
          >
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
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
                <ReferenceLine y={0} stroke="var(--border)" strokeWidth={1.5} />
                <Tooltip content={<CashFlowTooltip currency={data.currency} />} />
                <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
                <Area
                  type="monotone"
                  dataKey="netNum"
                  name="สุทธิรายงวด"
                  fill="var(--chart-2)"
                  fillOpacity={0.2}
                  stroke="var(--chart-2)"
                  strokeWidth={2}
                />
                <Line
                  type="monotone"
                  dataKey="cumulativeNum"
                  name="ยอดสะสมสุทธิ"
                  stroke="var(--chart-1)"
                  strokeWidth={2.5}
                  dot={false}
                  activeDot={{ r: 4 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
