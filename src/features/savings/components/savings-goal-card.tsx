"use client";

import Link from "next/link";
import {
  Calendar,
  CheckCircle2,
  ExternalLink,
  MoreHorizontal,
  Pencil,
  Plus,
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
import { formatThaiDate } from "@/features/dashboard/types";
import { SAVINGS_STATUS_LABELS } from "@/features/savings/components/savings-goal-form-dialog";
import { formatCurrency } from "@/lib/decimal";
import type { SavingsGoalDto } from "@/server/services/savings.service";

interface SavingsGoalCardProps {
  goal: SavingsGoalDto;
  onAddContribution: (goal: SavingsGoalDto) => void;
  onEdit: (goal: SavingsGoalDto) => void;
  onDelete: (goal: SavingsGoalDto) => void;
}

export function SavingsGoalCard({
  goal,
  onAddContribution,
  onEdit,
  onDelete,
}: SavingsGoalCardProps) {
  const pctNum = Math.min(100, Math.max(0, Number(goal.percentage)));

  return (
    <Card className={goal.status === "CANCELLED" ? "opacity-70" : undefined}>
      <CardHeader className="flex flex-row items-start justify-between gap-2 space-y-0 pb-3">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <CardTitle className="truncate text-base">
              <Link
                href={`/savings/${goal.id}`}
                className="hover:underline focus-visible:underline"
              >
                {goal.name}
              </Link>
            </CardTitle>
            <Badge
              variant={
                goal.status === "COMPLETED"
                  ? "default"
                  : goal.status === "CANCELLED"
                    ? "outline"
                    : "secondary"
              }
              className="gap-1 text-[10px]"
            >
              {goal.status === "COMPLETED" ? (
                <CheckCircle2 className="size-3" aria-hidden="true" />
              ) : null}
              {SAVINGS_STATUS_LABELS[goal.status]}
            </Badge>
          </div>
          <CardDescription className="flex flex-wrap items-center gap-1.5 text-xs">
            {goal.targetDate ? (
              <span className="inline-flex items-center gap-1">
                <Calendar className="size-3" aria-hidden="true" />
                เป้าหมาย {formatThaiDate(goal.targetDate)}
              </span>
            ) : (
              <span>ไม่กำหนดวันสิ้นสุด</span>
            )}
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{goal.contributionCount} รายการ</span>
          </CardDescription>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="size-8 shrink-0"
              aria-label={`จัดการเป้าหมาย ${goal.name}`}
            >
              <MoreHorizontal className="size-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem asChild>
              <Link href={`/savings/${goal.id}`}>
                <ExternalLink className="mr-2 size-4" />
                ดูรายละเอียดและประวัติ
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onEdit(goal)}>
              <Pencil className="mr-2 size-4" />
              แก้ไขเป้าหมาย
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => onDelete(goal)}
              className="text-destructive focus:text-destructive"
            >
              <Trash2 className="mr-2 size-4" />
              {goal.contributionCount > 0 ? "ยกเลิกเป้าหมาย" : "ลบเป้าหมาย"}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </CardHeader>

      <CardContent className="space-y-3">
        <div className="flex items-baseline justify-between gap-2 tabular-nums">
          <div>
            <p className="text-xs text-muted-foreground">ออมแล้ว</p>
            <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
              {formatCurrency(goal.currentAmount, goal.currency)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted-foreground">เป้าหมาย</p>
            <p className="text-sm font-semibold text-foreground">
              {formatCurrency(goal.targetAmount, goal.currency)}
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
            aria-label={`ความคืบหน้าเป้าหมายการออม ${goal.name}`}
          >
            <div
              className="h-full rounded-full bg-emerald-600 transition-all dark:bg-emerald-500"
              style={{ width: `${pctNum}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-xs text-muted-foreground tabular-nums">
            <span>{goal.percentage}%</span>
            <span>
              อีก {formatCurrency(goal.remainingAmount, goal.currency)}
            </span>
          </div>
        </div>

        {goal.status !== "CANCELLED" ? (
          <div className="pt-1">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="w-full text-xs"
              onClick={() => onAddContribution(goal)}
            >
              <Plus className="mr-1.5 size-3.5" aria-hidden="true" />
              เพิ่ม / ถอนเงินออม
            </Button>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
