"use client";

import Link from "next/link";
import { ArrowRight, PiggyBank } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatCurrency } from "@/lib/decimal";
import {
  formatThaiDate,
  type DashboardSavingsOverviewDto,
} from "@/features/dashboard/types";

interface SavingsOverviewWidgetProps {
  data: DashboardSavingsOverviewDto;
}

export function SavingsOverviewWidget({ data }: SavingsOverviewWidgetProps) {
  return (
    <Card className="flex flex-col">
      <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0">
        <div>
          <CardTitle>ภาพรวมเป้าหมายการออม</CardTitle>
          <CardDescription>
            {data.activeCount > 0 ? (
              <>
                ออมแล้ว{" "}
                <span className="font-medium text-foreground tabular-nums">
                  {formatCurrency(data.totalCurrentAmount, data.currency)}
                </span>{" "}
                จากเป้าหมาย{" "}
                <span className="font-medium text-foreground tabular-nums">
                  {formatCurrency(data.totalTargetAmount, data.currency)}
                </span>{" "}
                ({data.overallPercentage}%)
              </>
            ) : (
              "ติดตามความคืบหน้าของเป้าหมายการออมทั้งหมด"
            )}
          </CardDescription>
        </div>
        <Button asChild variant="ghost" size="sm" className="shrink-0 text-xs">
          <Link href="/savings">
            ดูทั้งหมด
            <ArrowRight className="ml-1 size-3.5" aria-hidden="true" />
          </Link>
        </Button>
      </CardHeader>
      <CardContent className="flex-1">
        {data.items.length === 0 ? (
          <EmptyState
            icon={PiggyBank}
            title="ยังไม่มีเป้าหมายการออม"
            description="สร้างเป้าหมายการออม เช่น เงินสำรองฉุกเฉิน หรือแผนท่องเที่ยว เพื่อติดตามยอดเงินออม"
            actionLabel="ไปยังหน้าเป้าหมายการออม"
            actionHref="/savings"
          />
        ) : (
          <ul className="space-y-4" aria-label="รายการเป้าหมายการออม">
            {data.items.map((goal) => {
              const pctNum = Math.min(100, Math.max(0, Number(goal.percentage)));

              return (
                <li key={goal.id} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">
                        {goal.name}
                      </p>
                      {goal.targetDate ? (
                        <p className="text-[11px] text-muted-foreground">
                          เป้าหมายวันที่ {formatThaiDate(goal.targetDate)}
                        </p>
                      ) : null}
                    </div>
                    <span className="shrink-0 text-xs font-medium text-emerald-600 dark:text-emerald-400 tabular-nums">
                      {goal.percentage}%
                    </span>
                  </div>

                  <div
                    className="h-2 w-full overflow-hidden rounded-full bg-muted"
                    role="progressbar"
                    aria-valuenow={Math.round(pctNum)}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`ความคืบหน้าเป้าหมายการออม ${goal.name}`}
                  >
                    <div
                      className="h-full rounded-full bg-emerald-600 transition-all dark:bg-emerald-500"
                      style={{ width: `${pctNum}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-xs text-muted-foreground tabular-nums">
                    <span>
                      ออมแล้ว {formatCurrency(goal.currentAmount, goal.currency)}
                    </span>
                    <span>
                      เป้า {formatCurrency(goal.targetAmount, goal.currency)}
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
