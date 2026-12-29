"use client";

import { useMemo, useState } from "react";
import type { SavingsGoalStatus } from "@prisma/client";
import { PiggyBank, Plus, Search } from "lucide-react";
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
import { ContributionFormDialog } from "@/features/savings/components/contribution-form-dialog";
import { SavingsGoalCard } from "@/features/savings/components/savings-goal-card";
import {
  SAVINGS_STATUS_LABELS,
  SavingsGoalFormDialog,
} from "@/features/savings/components/savings-goal-form-dialog";
import {
  calculatePercentage,
  formatCurrency,
  formatMoneyString,
  sumDecimals,
} from "@/lib/decimal";
import type { SavingsGoalDto } from "@/server/services/savings.service";
import type { WalletDto } from "@/server/services/wallet.service";

interface SavingsWorkspaceProps {
  initialGoals: SavingsGoalDto[];
  wallets: WalletDto[];
  defaultDate: string;
}

export function SavingsWorkspace({
  initialGoals,
  wallets,
  defaultDate,
}: SavingsWorkspaceProps) {
  const [goals, setGoals] = useState<SavingsGoalDto[]>(initialGoals);
  const [statusFilter, setStatusFilter] = useState<SavingsGoalStatus | "ALL">(
    "ALL"
  );
  const [search, setSearch] = useState("");
  const [goalDialogOpen, setGoalDialogOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<SavingsGoalDto | null>(null);
  const [contributingGoal, setContributingGoal] =
    useState<SavingsGoalDto | null>(null);
  const [deletingGoal, setDeletingGoal] = useState<SavingsGoalDto | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const filteredGoals = useMemo(() => {
    const q = search.trim().toLowerCase();
    return goals.filter((g) => {
      if (statusFilter === "ALL") {
        if (g.status === "CANCELLED") return false;
      } else if (g.status !== statusFilter) {
        return false;
      }
      if (q && !g.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [goals, statusFilter, search]);

  const stats = useMemo(() => {
    const nonCancelled = goals.filter((g) => g.status !== "CANCELLED");
    const currency = nonCancelled[0]?.currency ?? "THB";
    const totalTarget = sumDecimals(nonCancelled.map((g) => g.targetAmount));
    const totalCurrent = sumDecimals(nonCancelled.map((g) => g.currentAmount));
    const overallPct = calculatePercentage(totalCurrent, totalTarget, 2);
    const completedCount = nonCancelled.filter(
      (g) => g.status === "COMPLETED"
    ).length;

    return {
      currency,
      activeCount: nonCancelled.filter((g) => g.status === "ACTIVE").length,
      completedCount,
      totalTarget: formatMoneyString(totalTarget),
      totalCurrent: formatMoneyString(totalCurrent),
      overallPct,
    };
  }, [goals]);

  const handleSavedGoal = (saved: SavingsGoalDto) => {
    setGoals((prev) => {
      const exists = prev.some((g) => g.id === saved.id);
      if (exists) {
        return prev.map((g) => (g.id === saved.id ? saved : g));
      }
      return [saved, ...prev];
    });
  };

  const handleContributionCreated = ({ goal }: { goal: SavingsGoalDto }) => {
    setGoals((prev) => prev.map((g) => (g.id === goal.id ? goal : g)));
  };

  const handleConfirmDelete = async () => {
    if (!deletingGoal || isDeleting) return;
    setIsDeleting(true);
    try {
      const response = await fetch(
        `/api/v1/savings-goals/${deletingGoal.id}`,
        { method: "DELETE" }
      );
      const json = (await response.json()) as {
        success: boolean;
        data?: { deleted: boolean; cancelled: boolean };
        error?: { message?: string };
      };
      if (!response.ok || !json.success) {
        throw new Error(json.error?.message || "ไม่สามารถลบเป้าหมายการออมได้");
      }

      if (json.data?.cancelled) {
        setGoals((prev) =>
          prev.map((g) =>
            g.id === deletingGoal.id ? { ...g, status: "CANCELLED" } : g
          )
        );
        toast.success("ยกเลิกเป้าหมายการออมเรียบร้อยแล้ว (เก็บประวัติการออมไว้)");
      } else {
        setGoals((prev) => prev.filter((g) => g.id !== deletingGoal.id));
        toast.success("ลบเป้าหมายการออมเรียบร้อยแล้ว");
      }
      setDeletingGoal(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="เป้าหมายการออม"
        description="วางแผนเป้าหมายเงินออมและติดตามยอดสมทบจากกระเป๋าเงินของคุณ"
        actions={
          <Button
            size="sm"
            onClick={() => {
              setEditingGoal(null);
              setGoalDialogOpen(true);
            }}
          >
            <Plus className="mr-1.5 size-4" aria-hidden="true" />
            สร้างเป้าหมายการออม
          </Button>
        }
      />

      {/* Summary KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              ยอดเงินออมสะสมรวม
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
              {formatCurrency(stats.totalCurrent, stats.currency)}
            </p>
            <p className="mt-1 text-xs text-muted-foreground tabular-nums">
              {stats.overallPct}% ของเป้าหมายรวม
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              เป้าหมายเงินออมรวม
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold tabular-nums">
              {formatCurrency(stats.totalTarget, stats.currency)}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              รวมเป้าหมายที่กำลังออมและสำเร็จแล้ว
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              กำลังดำเนินการ
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold tabular-nums">
              {stats.activeCount}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">เป้าหมายที่กำลังออม</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              บรรลุเป้าหมายแล้ว
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
              {stats.completedCount}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">เป้าหมายที่ออมครบแล้ว</p>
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
            placeholder="ค้นหาชื่อเป้าหมายการออม..."
            className="h-9 pl-9 text-sm"
            aria-label="ค้นหาชื่อเป้าหมายการออม"
          />
        </div>

        <Select
          value={statusFilter}
          onValueChange={(v) => setStatusFilter(v as SavingsGoalStatus | "ALL")}
        >
          <SelectTrigger className="h-9 w-[180px] text-xs" aria-label="กรองตามสถานะเป้าหมาย">
            <SelectValue placeholder="สถานะทั้งหมด" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">ใช้งานอยู่และสำเร็จแล้ว</SelectItem>
            {(Object.keys(SAVINGS_STATUS_LABELS) as SavingsGoalStatus[]).map(
              (key) => (
                <SelectItem key={key} value={key}>
                  {SAVINGS_STATUS_LABELS[key]}
                </SelectItem>
              )
            )}
          </SelectContent>
        </Select>
      </div>

      {/* Goals Grid */}
      {filteredGoals.length === 0 ? (
        <EmptyState
          icon={PiggyBank}
          title={
            goals.length === 0
              ? "ยังไม่มีเป้าหมายการออม"
              : "ไม่พบเป้าหมายการออมตามเงื่อนไขที่เลือก"
          }
          description={
            goals.length === 0
              ? "สร้างเป้าหมายแรก เช่น เงินสำรองฉุกเฉิน หรือแผนท่องเที่ยว เพื่อเริ่มสะสมเงินออม"
              : "ลองปรับคำค้นหาหรือเปลี่ยนตัวกรองสถานะใหม่"
          }
          actionLabel={goals.length === 0 ? "สร้างเป้าหมายแรก" : undefined}
          onAction={
            goals.length === 0
              ? () => {
                  setEditingGoal(null);
                  setGoalDialogOpen(true);
                }
              : undefined
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredGoals.map((goal) => (
            <SavingsGoalCard
              key={goal.id}
              goal={goal}
              onAddContribution={setContributingGoal}
              onEdit={(g) => {
                setEditingGoal(g);
                setGoalDialogOpen(true);
              }}
              onDelete={setDeletingGoal}
            />
          ))}
        </div>
      )}

      <SavingsGoalFormDialog
        open={goalDialogOpen}
        onOpenChange={setGoalDialogOpen}
        editingGoal={editingGoal}
        onSaved={handleSavedGoal}
      />

      <ContributionFormDialog
        open={contributingGoal !== null}
        onOpenChange={(open) => {
          if (!open) setContributingGoal(null);
        }}
        goal={contributingGoal}
        wallets={wallets}
        defaultDate={defaultDate}
        onCreated={handleContributionCreated}
      />

      <ConfirmationDialog
        open={deletingGoal !== null}
        onOpenChange={(open) => {
          if (!open) setDeletingGoal(null);
        }}
        title={
          deletingGoal && deletingGoal.contributionCount > 0
            ? "ยืนยันการยกเลิกเป้าหมายการออม"
            : "ยืนยันการลบเป้าหมายการออม"
        }
        description={
          deletingGoal
            ? deletingGoal.contributionCount > 0
              ? `เป้าหมาย "${deletingGoal.name}" มีประวัติการออมแล้ว ระบบจะเปลี่ยนสถานะเป็นยกเลิกเพื่อรักษาประวัติการออมไว้`
              : `ต้องการลบเป้าหมาย "${deletingGoal.name}" ใช่หรือไม่?`
            : ""
        }
        confirmLabel={
          deletingGoal && deletingGoal.contributionCount > 0
            ? "ยกเลิกเป้าหมาย"
            : "ลบเป้าหมาย"
        }
        variant="destructive"
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
