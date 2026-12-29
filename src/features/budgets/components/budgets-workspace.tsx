"use client";

import { useMemo, useState } from "react";
import type { BudgetPeriod } from "@prisma/client";
import { AlertTriangle, PieChart, Plus, Search } from "lucide-react";
import { toast } from "sonner";
import { ConfirmationDialog } from "@/components/shared/confirmation-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { BudgetCard } from "@/features/budgets/components/budget-card";
import {
  BUDGET_PERIOD_LABELS,
  BudgetFormDialog,
} from "@/features/budgets/components/budget-form-dialog";
import {
  calculatePercentage,
  formatCurrency,
  formatMoneyString,
  sumDecimals,
  toDecimal,
} from "@/lib/decimal";
import type { BudgetDto } from "@/server/services/budget.service";
import type { CategoryDto } from "@/server/services/category.service";

interface BudgetsWorkspaceProps {
  initialBudgets: BudgetDto[];
  expenseCategories: CategoryDto[];
  defaultStartDate: string;
  defaultEndDate: string;
}

export function BudgetsWorkspace({
  initialBudgets,
  expenseCategories,
  defaultStartDate,
  defaultEndDate,
}: BudgetsWorkspaceProps) {
  const [budgets, setBudgets] = useState<BudgetDto[]>(initialBudgets);
  const [periodFilter, setPeriodFilter] = useState<BudgetPeriod | "ALL">("ALL");
  const [showInactive, setShowInactive] = useState(false);
  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<BudgetDto | null>(null);
  const [deletingBudget, setDeletingBudget] = useState<BudgetDto | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const filteredBudgets = useMemo(() => {
    const q = search.trim().toLowerCase();
    return budgets.filter((b) => {
      if (!showInactive && !b.isActive) return false;
      if (periodFilter !== "ALL" && b.period !== periodFilter) return false;
      if (q && !b.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [budgets, periodFilter, showInactive, search]);

  const activeBudgets = useMemo(
    () => budgets.filter((b) => b.isActive),
    [budgets]
  );

  const summaryStats = useMemo(() => {
    const currency = activeBudgets[0]?.currency ?? "THB";
    const totalBudget = sumDecimals(activeBudgets.map((b) => b.amount));
    const totalSpent = sumDecimals(activeBudgets.map((b) => b.spent));
    const totalRemaining = totalBudget.minus(totalSpent);
    const overallPct = calculatePercentage(totalSpent, totalBudget, 2);
    const alertCount = activeBudgets.filter((b) => b.alertTriggered).length;

    return {
      currency,
      totalBudget: formatMoneyString(totalBudget),
      totalSpent: formatMoneyString(totalSpent),
      totalRemaining: formatMoneyString(totalRemaining),
      overallPct,
      alertCount,
      isOver: totalRemaining.lt(0),
    };
  }, [activeBudgets]);

  const handleOpenCreate = () => {
    setEditingBudget(null);
    setFormOpen(true);
  };

  const handleOpenEdit = (budget: BudgetDto) => {
    setEditingBudget(budget);
    setFormOpen(true);
  };

  const handleSaved = (saved: BudgetDto) => {
    setBudgets((prev) => {
      const exists = prev.some((b) => b.id === saved.id);
      if (exists) {
        return prev.map((b) => (b.id === saved.id ? saved : b));
      }
      return [saved, ...prev];
    });
  };

  const handleConfirmDelete = async () => {
    if (!deletingBudget || isDeleting) return;
    setIsDeleting(true);
    try {
      const response = await fetch(`/api/v1/budgets/${deletingBudget.id}`, {
        method: "DELETE",
      });
      const json = (await response.json()) as {
        success: boolean;
        error?: { message?: string };
      };
      if (!response.ok || !json.success) {
        throw new Error(json.error?.message || "ไม่สามารถลบงบประมาณได้");
      }
      setBudgets((prev) => prev.filter((b) => b.id !== deletingBudget.id));
      toast.success("ลบงบประมาณเรียบร้อยแล้ว");
      setDeletingBudget(null);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "เกิดข้อผิดพลาดในการลบงบประมาณ"
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="งบประมาณ"
        description="ตั้งวงเงินการใช้จ่ายและติดตามการแจ้งเตือนเมื่อใกล้เกินงบ"
        actions={
          <Button size="sm" onClick={handleOpenCreate}>
            <Plus className="mr-1.5 size-4" aria-hidden="true" />
            สร้างงบประมาณ
          </Button>
        }
      />

      {/* Summary KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              วงเงินรวม (ใช้งานอยู่)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold tabular-nums">
              {formatCurrency(summaryStats.totalBudget, summaryStats.currency)}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {activeBudgets.length} งบประมาณ
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              ใช้ไปแล้วทั้งหมด
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-destructive tabular-nums">
              {formatCurrency(summaryStats.totalSpent, summaryStats.currency)}
            </p>
            <p className="mt-1 text-xs text-muted-foreground tabular-nums">
              {summaryStats.overallPct}% ของวงเงินรวม
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              คงเหลือรวม
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p
              className={`text-2xl font-bold tabular-nums ${
                summaryStats.isOver
                  ? "text-destructive"
                  : "text-emerald-600 dark:text-emerald-400"
              }`}
            >
              {formatCurrency(
                toDecimal(summaryStats.totalRemaining).abs(),
                summaryStats.currency
              )}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {summaryStats.isOver ? "ใช้เกินวงเงินรวม" : "ยังอยู่ในวงเงินรวม"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              งบที่ถึงเกณฑ์แจ้งเตือน
            </CardTitle>
            <AlertTriangle
              className={`size-4 ${
                summaryStats.alertCount > 0
                  ? "text-destructive"
                  : "text-muted-foreground"
              }`}
              aria-hidden="true"
            />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold tabular-nums">
              {summaryStats.alertCount}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {summaryStats.alertCount > 0
                ? "ควรตรวจสอบรายจ่ายที่ใกล้หรือเกินงบ"
                : "ทุกงบประมาณอยู่ในเกณฑ์ปกติ"}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-xs">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ค้นหาชื่องบประมาณ..."
            className="h-9 pl-9 text-sm"
            aria-label="ค้นหาชื่องบประมาณ"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Select
            value={periodFilter}
            onValueChange={(v) => setPeriodFilter(v as BudgetPeriod | "ALL")}
          >
            <SelectTrigger className="h-9 w-[160px] text-xs" aria-label="กรองตามรอบงบประมาณ">
              <SelectValue placeholder="ทุกรอบเวลา" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">ทุกรอบเวลา</SelectItem>
              {(Object.keys(BUDGET_PERIOD_LABELS) as BudgetPeriod[]).map((k) => (
                <SelectItem key={k} value={k}>
                  {BUDGET_PERIOD_LABELS[k]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button
            type="button"
            variant={showInactive ? "secondary" : "outline"}
            size="sm"
            className="h-9 text-xs"
            onClick={() => setShowInactive((prev) => !prev)}
          >
            {showInactive ? "ซ่อนงบที่ปิดใช้งาน" : "แสดงงบที่ปิดใช้งาน"}
          </Button>
        </div>
      </div>

      {/* Budget List */}
      {filteredBudgets.length === 0 ? (
        <EmptyState
          icon={PieChart}
          title={
            budgets.length === 0
              ? "ยังไม่มีงบประมาณ"
              : "ไม่พบงบประมาณตามเงื่อนไขที่เลือก"
          }
          description={
            budgets.length === 0
              ? "สร้างงบประมาณแรกของคุณเพื่อควบคุมรายจ่ายและรับการแจ้งเตือนเมื่อใกล้ครบวงเงิน"
              : "ลองปรับคำค้นหาหรือตัวกรองรอบงบประมาณใหม่"
          }
          actionLabel={budgets.length === 0 ? "สร้างงบประมาณแรก" : undefined}
          onAction={budgets.length === 0 ? handleOpenCreate : undefined}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredBudgets.map((budget) => (
            <BudgetCard
              key={budget.id}
              budget={budget}
              onEdit={handleOpenEdit}
              onDelete={setDeletingBudget}
            />
          ))}
        </div>
      )}

      <BudgetFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        editingBudget={editingBudget}
        expenseCategories={expenseCategories}
        defaultStartDate={defaultStartDate}
        defaultEndDate={defaultEndDate}
        onSaved={handleSaved}
      />

      <ConfirmationDialog
        open={deletingBudget !== null}
        onOpenChange={(open) => {
          if (!open) setDeletingBudget(null);
        }}
        title="ยืนยันการลบงบประมาณ"
        description={
          deletingBudget
            ? `ต้องการลบงบประมาณ "${deletingBudget.name}" ใช่หรือไม่? การลบงบประมาณจะไม่ส่งผลต่อรายการธุรกรรมหรือยอดเงินในกระเป๋า`
            : ""
        }
        confirmLabel="ลบงบประมาณ"
        variant="destructive"
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
