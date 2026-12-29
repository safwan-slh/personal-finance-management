"use client";

import Link from "next/link";
import {
  AlertTriangle,
  Calendar,
  ExternalLink,
  MoreHorizontal,
  Pencil,
  Trash2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { BUDGET_PERIOD_LABELS } from "@/features/budgets/components/budget-form-dialog";
import { formatThaiDate } from "@/features/dashboard/types";
import { compareDecimal, formatCurrency, ZERO } from "@/lib/decimal";
import type { BudgetDto } from "@/server/services/budget.service";

interface BudgetCardProps {
  budget: BudgetDto;
  onEdit: (budget: BudgetDto) => void;
  onDelete: (budget: BudgetDto) => void;
}

export function BudgetCard({ budget, onEdit, onDelete }: BudgetCardProps) {
  const pctNum = Math.min(100, Math.max(0, Number(budget.percentageUsed)));
  const isOver = compareDecimal(budget.remaining, ZERO) < 0;

  const barColorClass =
    budget.status === "EXCEEDED"
      ? "bg-destructive"
      : budget.status === "WARNING"
        ? "bg-amber-500"
        : "bg-primary";

  return (
    <Card className={!budget.isActive ? "opacity-70" : undefined}>
      <CardHeader className="flex flex-row items-start justify-between gap-2 space-y-0 pb-3">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <CardTitle className="truncate text-base">
              <Link
                href={`/budgets/${budget.id}`}
                className="hover:underline focus-visible:underline"
              >
                {budget.name}
              </Link>
            </CardTitle>
            {!budget.isActive ? (
              <Badge variant="outline" className="text-[10px]">
                ปิดใช้งาน
              </Badge>
            ) : null}
            {budget.status === "EXCEEDED" ? (
              <Badge variant="destructive" className="gap-1 text-[10px]">
                <AlertTriangle className="size-3" aria-hidden="true" />
                เกินงบ
              </Badge>
            ) : budget.status === "WARNING" ? (
              <Badge variant="secondary" className="gap-1 text-[10px]">
                <AlertTriangle className="size-3" aria-hidden="true" />
                ถึงเกณฑ์เตือน ({budget.alertThreshold}%)
              </Badge>
            ) : null}
          </div>
          <CardDescription className="flex flex-wrap items-center gap-1.5 text-xs">
            <span>{BUDGET_PERIOD_LABELS[budget.period]}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="size-3" aria-hidden="true" />
              {formatThaiDate(budget.startDate)} – {formatThaiDate(budget.endDate)}
            </span>
          </CardDescription>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="size-8 shrink-0"
              aria-label={`จัดการงบประมาณ ${budget.name}`}
            >
              <MoreHorizontal className="size-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem asChild>
              <Link href={`/budgets/${budget.id}`}>
                <ExternalLink className="mr-2 size-4" />
                ดูรายละเอียด
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onEdit(budget)}>
              <Pencil className="mr-2 size-4" />
              แก้ไข
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => onDelete(budget)}
              className="text-destructive focus:text-destructive"
            >
              <Trash2 className="mr-2 size-4" />
              ลบงบประมาณ
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </CardHeader>

      <CardContent className="space-y-3">
        <div className="flex items-baseline justify-between gap-2 tabular-nums">
          <div>
            <p className="text-xs text-muted-foreground">ใช้ไปแล้ว</p>
            <p
              className={`text-lg font-bold ${
                budget.status === "EXCEEDED"
                  ? "text-destructive"
                  : "text-foreground"
              }`}
            >
              {formatCurrency(budget.spent, budget.currency)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted-foreground">วงเงิน</p>
            <p className="text-sm font-semibold text-foreground">
              {formatCurrency(budget.amount, budget.currency)}
            </p>
          </div>
        </div>

        <div className="space-y-1">
          <div
            className="h-2 w-full overflow-hidden rounded-full bg-muted"
            role="progressbar"
            aria-valuenow={Math.round(pctNum)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`สัดส่วนการใช้งบประมาณ ${budget.name}`}
          >
            <div
              className={`h-full rounded-full transition-all ${barColorClass}`}
              style={{ width: `${pctNum}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-xs tabular-nums">
            <span className="text-muted-foreground">
              {budget.percentageUsed}% ของวงเงิน
            </span>
            <span
              className={
                isOver
                  ? "font-medium text-destructive"
                  : "text-muted-foreground"
              }
            >
              {isOver
                ? `เกินงบ ${formatCurrency(budget.remaining.replace("-", ""), budget.currency)}`
                : `คงเหลือ ${formatCurrency(budget.remaining, budget.currency)}`}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-1 pt-1">
          {budget.categories.length === 0 ? (
            <Badge variant="outline" className="text-[11px] font-normal">
              ทุกหมวดหมู่รายจ่าย
            </Badge>
          ) : (
            <>
              {budget.categories.slice(0, 3).map((cat) => (
                <Badge
                  key={cat.id}
                  variant="secondary"
                  className="text-[11px] font-normal"
                >
                  {cat.name}
                </Badge>
              ))}
              {budget.categories.length > 3 ? (
                <Badge variant="outline" className="text-[11px] font-normal">
                  +{budget.categories.length - 3} หมวด
                </Badge>
              ) : null}
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
