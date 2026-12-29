"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowUpRight,
  Calendar,
  Pencil,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { ConfirmationDialog } from "@/components/shared/confirmation-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { FinanceIcon } from "@/components/shared/finance-icon";
import { PageHeader } from "@/components/shared/page-header";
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
  BUDGET_PERIOD_LABELS,
  BudgetFormDialog,
} from "@/features/budgets/components/budget-form-dialog";
import { formatThaiDate } from "@/features/dashboard/types";
import { compareDecimal, formatCurrency, ZERO } from "@/lib/decimal";
import type { BudgetSummaryDto } from "@/server/services/budget.service";
import type { CategoryDto } from "@/server/services/category.service";

interface BudgetDetailViewProps {
  initialSummary: BudgetSummaryDto;
  expenseCategories: CategoryDto[];
}

export function BudgetDetailView({
  initialSummary,
  expenseCategories,
}: BudgetDetailViewProps) {
  const router = useRouter();
  const [summary, setSummary] = useState<BudgetSummaryDto>(initialSummary);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const pctNum = Math.min(100, Math.max(0, Number(summary.percentageUsed)));
  const isOver = compareDecimal(summary.remaining, ZERO) < 0;
  const barColorClass =
    summary.status === "EXCEEDED"
      ? "bg-destructive"
      : summary.status === "WARNING"
        ? "bg-amber-500"
        : "bg-primary";

  const refreshSummary = async () => {
    const res = await fetch(`/api/v1/budgets/${summary.id}/summary`, {
      cache: "no-store",
    });
    const json = (await res.json()) as {
      success: boolean;
      data?: BudgetSummaryDto;
    };
    if (res.ok && json.success && json.data) {
      setSummary(json.data);
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/v1/budgets/${summary.id}`, {
        method: "DELETE",
      });
      const json = (await res.json()) as {
        success: boolean;
        error?: { message?: string };
      };
      if (!res.ok || !json.success) {
        throw new Error(json.error?.message || "ไม่สามารถลบงบประมาณได้");
      }
      toast.success("ลบงบประมาณเรียบร้อยแล้ว");
      router.push("/budgets");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <Button asChild variant="ghost" size="sm" className="-ml-2 mb-2">
          <Link href="/budgets">
            <ArrowLeft className="mr-1.5 size-4" aria-hidden="true" />
            กลับไปหน้างบประมาณ
          </Link>
        </Button>

        <PageHeader
          title={summary.name}
          description={`${BUDGET_PERIOD_LABELS[summary.period]} · ${formatThaiDate(summary.startDate)} – ${formatThaiDate(summary.endDate)}`}
          actions={
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setEditOpen(true)}
              >
                <Pencil className="mr-1.5 size-4" aria-hidden="true" />
                แก้ไข
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => setDeleteOpen(true)}
              >
                <Trash2 className="mr-1.5 size-4" aria-hidden="true" />
                ลบ
              </Button>
            </div>
          }
        />
      </div>

      {summary.alertTriggered ? (
        <div
          role="alert"
          className={`flex items-start gap-3 rounded-xl border p-4 text-sm ${
            summary.status === "EXCEEDED"
              ? "border-destructive/30 bg-destructive/10 text-destructive"
              : "border-border bg-muted text-foreground"
          }`}
        >
          <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-semibold">
              {summary.status === "EXCEEDED"
                ? "ใช้จ่ายเกินวงเงินงบประมาณแล้ว"
                : `ใช้จ่ายถึงเกณฑ์แจ้งเตือน (${summary.alertThreshold}%) แล้ว`}
            </p>
            <p className="mt-0.5 text-xs opacity-90">
              ปัจจุบันใช้ไปแล้ว {summary.percentageUsed}% (
              {formatCurrency(summary.spent, summary.currency)} จาก{" "}
              {formatCurrency(summary.amount, summary.currency)})
            </p>
          </div>
        </div>
      ) : null}

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle>ความคืบหน้าการใช้งบประมาณ</CardTitle>
              <CardDescription className="mt-1 flex items-center gap-1.5">
                <Calendar className="size-3.5" aria-hidden="true" />
                เหลือเวลาอีก {summary.daysRemaining} วัน ·{" "}
                {summary.transactionCount} รายการรายจ่าย
              </CardDescription>
            </div>
            <Badge
              variant={
                summary.status === "EXCEEDED" ? "destructive" : "secondary"
              }
              className="tabular-nums"
            >
              {summary.percentageUsed}%
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div
            className="h-3 w-full overflow-hidden rounded-full bg-muted"
            role="progressbar"
            aria-valuenow={Math.round(pctNum)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`ความคืบหน้างบประมาณ ${summary.name}`}
          >
            <div
              className={`h-full rounded-full transition-all ${barColorClass}`}
              style={{ width: `${pctNum}%` }}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3 tabular-nums">
            <div>
              <p className="text-xs text-muted-foreground">วงเงินงบประมาณ</p>
              <p className="text-xl font-bold text-foreground">
                {formatCurrency(summary.amount, summary.currency)}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">ใช้ไปแล้ว</p>
              <p className="text-xl font-bold text-destructive">
                {formatCurrency(summary.spent, summary.currency)}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">
                {isOver ? "เกินงบประมาณ" : "คงเหลือ"}
              </p>
              <p
                className={`text-xl font-bold ${
                  isOver
                    ? "text-destructive"
                    : "text-emerald-600 dark:text-emerald-400"
                }`}
              >
                {formatCurrency(
                  summary.remaining.replace("-", ""),
                  summary.currency
                )}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>รายจ่ายแยกตามหมวดหมู่</CardTitle>
            <CardDescription>
              สัดส่วนรายจ่ายที่นับรวมในงบประมาณนี้
            </CardDescription>
          </CardHeader>
          <CardContent>
            {summary.categoryBreakdown.length === 0 ? (
              <EmptyState
                icon={ArrowUpRight}
                title="ยังไม่มีรายจ่ายในช่วงงบประมาณนี้"
                description="เมื่อมีรายการรายจ่ายที่ตรงเงื่อนไข ระบบจะสรุปแยกตามหมวดหมู่ที่นี่"
              />
            ) : (
              <ul className="space-y-3">
                {summary.categoryBreakdown.map((item, idx) => (
                  <li
                    key={`${item.categoryId ?? "none"}-${idx}`}
                    className="flex items-center justify-between gap-3 text-sm"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-foreground">
                        <FinanceIcon
                          name={item.icon ?? "tag"}
                          className="size-4"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-medium text-foreground">
                          {item.categoryName}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {item.transactionCount} รายการ
                        </p>
                      </div>
                    </div>
                    <div className="shrink-0 text-right tabular-nums">
                      <p className="font-semibold text-foreground">
                        {formatCurrency(item.spent, summary.currency)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {item.percentageOfSpent}%
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>รายการรายจ่ายล่าสุดในงบนี้</CardTitle>
            <CardDescription>
              แสดงสูงสุด 15 รายการล่าสุด (ไม่รวมการโอนเงิน)
            </CardDescription>
          </CardHeader>
          <CardContent>
            {summary.recentTransactions.length === 0 ? (
              <EmptyState
                icon={ArrowUpRight}
                title="ยังไม่มีรายการรายจ่าย"
                description="ยังไม่มีธุรกรรมรายจ่ายในช่วงวันที่และหมวดหมู่ของงบนี้"
                actionLabel="ไปที่หน้ารายการธุรกรรม"
                actionHref="/transactions"
              />
            ) : (
              <ul className="divide-y divide-border">
                {summary.recentTransactions.map((txn) => (
                  <li
                    key={txn.id}
                    className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">
                        {txn.description || txn.category?.name || "รายจ่าย"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {txn.wallet.name} · {formatThaiDate(txn.transactionDate)}
                      </p>
                    </div>
                    <span className="shrink-0 text-sm font-semibold text-destructive tabular-nums">
                      -{formatCurrency(txn.amount, txn.wallet.currency)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      <BudgetFormDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        editingBudget={summary}
        expenseCategories={expenseCategories}
        defaultStartDate={summary.startDate}
        defaultEndDate={summary.endDate}
        onSaved={() => {
          void refreshSummary();
        }}
      />

      <ConfirmationDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="ยืนยันการลบงบประมาณ"
        description={`ต้องการลบงบประมาณ "${summary.name}" ใช่หรือไม่? การลบงบประมาณจะไม่ส่งผลต่อรายการธุรกรรมหรือยอดเงินในกระเป๋า`}
        confirmLabel="ลบงบประมาณ"
        variant="destructive"
        isLoading={isDeleting}
        onConfirm={handleDelete}
      />
    </div>
  );
}
