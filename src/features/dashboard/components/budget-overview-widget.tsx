"use client";

import Link from "next/link";
import { AlertTriangle, ArrowRight, PieChart } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatCurrency } from "@/lib/decimal";
import type { DashboardBudgetOverviewDto } from "@/features/dashboard/types";

interface BudgetOverviewWidgetProps {
  data: DashboardBudgetOverviewDto;
}

export function BudgetOverviewWidget({ data }: BudgetOverviewWidgetProps) {
  return (
    <Card className="flex flex-col">
      <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0">
        <div>
          <CardTitle>ภาพรวมงบประมาณ</CardTitle>
          <CardDescription>
            {data.activeCount > 0 ? (
              <>
                ใช้ไปแล้ว{" "}
                <span className="font-medium text-foreground tabular-nums">
                  {formatCurrency(data.totalSpent, data.currency)}
                </span>{" "}
                จาก{" "}
                <span className="font-medium text-foreground tabular-nums">
                  {formatCurrency(data.totalBudget, data.currency)}
                </span>{" "}
                ({data.overallPercentageUsed}%)
              </>
            ) : (
              "ติดตามวงเงินรายจ่ายเทียบกับแผนที่ตั้งไว้"
            )}
          </CardDescription>
        </div>
        <Button asChild variant="ghost" size="sm" className="shrink-0 text-xs">
          <Link href="/budgets">
            ดูทั้งหมด
            <ArrowRight className="ml-1 size-3.5" aria-hidden="true" />
          </Link>
        </Button>
      </CardHeader>
      <CardContent className="flex-1">
        {data.items.length === 0 ? (
          <EmptyState
            icon={PieChart}
            title="ยังไม่มีงบประมาณในช่วงเวลานี้"
            description="ตั้งงบประมาณรายเดือนหรือตามหมวดหมู่เพื่อควบคุมรายจ่ายให้อยู่ในแผน"
            actionLabel="ไปยังหน้างบประมาณ"
            actionHref="/budgets"
          />
        ) : (
          <ul className="space-y-4" aria-label="รายการงบประมาณที่ใช้งานอยู่">
            {data.items.map((item) => {
              const pctNum = Math.min(100, Math.max(0, Number(item.percentageUsed)));
              const barColorClass =
                item.status === "EXCEEDED"
                  ? "bg-destructive"
                  : item.status === "WARNING"
                    ? "bg-amber-500"
                    : "bg-primary";

              return (
                <li key={item.id} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="truncate text-sm font-medium text-foreground">
                        {item.name}
                      </span>
                      {item.status === "EXCEEDED" ? (
                        <Badge variant="destructive" className="h-5 gap-1 text-[10px]">
                          <AlertTriangle className="size-3" aria-hidden="true" />
                          เกินงบ
                        </Badge>
                      ) : item.status === "WARNING" ? (
                        <Badge variant="secondary" className="h-5 gap-1 text-[10px]">
                          <AlertTriangle className="size-3" aria-hidden="true" />
                          ใกล้เต็มงบ
                        </Badge>
                      ) : null}
                    </div>
                    <span className="shrink-0 text-xs font-medium text-muted-foreground tabular-nums">
                      {item.percentageUsed}%
                    </span>
                  </div>

                  <div
                    className="h-2 w-full overflow-hidden rounded-full bg-muted"
                    role="progressbar"
                    aria-valuenow={Math.round(pctNum)}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`ความคืบหน้างบประมาณ ${item.name}`}
                  >
                    <div
                      className={`h-full rounded-full transition-all ${barColorClass}`}
                      style={{ width: `${pctNum}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-xs text-muted-foreground tabular-nums">
                    <span>
                      ใช้ไป {formatCurrency(item.spent, data.currency)}
                    </span>
                    <span>
                      วงเงิน {formatCurrency(item.amount, data.currency)}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
