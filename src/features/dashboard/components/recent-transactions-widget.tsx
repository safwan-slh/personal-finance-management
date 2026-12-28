"use client";

import Link from "next/link";
import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowRight,
  ArrowUpRight,
} from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { FinanceIcon } from "@/components/shared/finance-icon";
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
import {
  formatThaiDate,
  type DashboardRecentTransactionDto,
} from "@/features/dashboard/types";

interface RecentTransactionsWidgetProps {
  transactions: DashboardRecentTransactionDto[];
}

export function RecentTransactionsWidget({
  transactions,
}: RecentTransactionsWidgetProps) {
  return (
    <Card className="flex flex-col">
      <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0">
        <div>
          <CardTitle>รายการธุรกรรมล่าสุด</CardTitle>
          <CardDescription>รายรับและรายจ่ายล่าสุดในช่วงที่เลือก</CardDescription>
        </div>
        <Button asChild variant="ghost" size="sm" className="shrink-0 text-xs">
          <Link href="/transactions">
            ดูทั้งหมด
            <ArrowRight className="ml-1 size-3.5" aria-hidden="true" />
          </Link>
        </Button>
      </CardHeader>
      <CardContent className="flex-1">
        {transactions.length === 0 ? (
          <EmptyState
            icon={ArrowLeftRight}
            title="ยังไม่มีรายการธุรกรรม"
            description="เริ่มบันทึกรายรับหรือรายจ่ายเพื่อติดตามความเคลื่อนไหวทางการเงินของคุณ"
            actionLabel="เพิ่มรายการธุรกรรม"
            actionHref="/transactions"
          />
        ) : (
          <ul className="divide-y divide-border" aria-label="รายการธุรกรรมล่าสุด">
            {transactions.map((txn) => {
              const isIncome = txn.type === "INCOME";
              const title =
                txn.description || txn.category?.name || (isIncome ? "รายรับ" : "รายจ่าย");

              return (
                <li
                  key={txn.id}
                  className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div
                      className={`flex size-9 shrink-0 items-center justify-center rounded-lg border border-border ${
                        isIncome
                          ? "bg-muted text-emerald-600 dark:text-emerald-400"
                          : "bg-destructive/10 text-destructive"
                      }`}
                    >
                      <FinanceIcon
                        name={txn.category?.icon ?? (isIncome ? "trending-up" : "tag")}
                        className="size-4"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">
                        {title}
                      </p>
                      <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                        <span className="truncate">{txn.wallet.name}</span>
                        <span aria-hidden="true">·</span>
                        <span>{formatThaiDate(txn.transactionDate)}</span>
                        {txn.category ? (
                          <Badge
                            variant="secondary"
                            className="h-4 px-1.5 text-[10px] font-normal"
                          >
                            {txn.category.name}
                          </Badge>
                        ) : null}
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1 text-right tabular-nums">
                    {isIncome ? (
                      <ArrowDownLeft
                        className="size-3.5 text-emerald-600 dark:text-emerald-400"
                        aria-hidden="true"
                      />
                    ) : (
                      <ArrowUpRight
                        className="size-3.5 text-destructive"
                        aria-hidden="true"
                      />
                    )}
                    <span
                      className={`text-sm font-semibold ${
                        isIncome
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-destructive"
                      }`}
                    >
                      {isIncome ? "+" : "-"}
                      {formatCurrency(txn.amount, txn.wallet.currency)}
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
