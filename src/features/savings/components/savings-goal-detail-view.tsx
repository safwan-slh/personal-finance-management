"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowDownLeft,
  ArrowLeft,
  ArrowUpRight,
  Calendar,
  Pencil,
  PiggyBank,
  Plus,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { ConfirmationDialog } from "@/components/shared/confirmation-dialog";
import { EmptyState } from "@/components/shared/empty-state";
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
import { formatThaiDate } from "@/features/dashboard/types";
import { ContributionFormDialog } from "@/features/savings/components/contribution-form-dialog";
import {
  SAVINGS_STATUS_LABELS,
  SavingsGoalFormDialog,
} from "@/features/savings/components/savings-goal-form-dialog";
import { formatCurrency } from "@/lib/decimal";
import type {
  SavingsContributionDto,
  SavingsGoalDetailDto,
} from "@/server/services/savings.service";
import type { WalletDto } from "@/server/services/wallet.service";

interface SavingsGoalDetailViewProps {
  initialGoal: SavingsGoalDetailDto;
  wallets: WalletDto[];
  defaultDate: string;
}

export function SavingsGoalDetailView({
  initialGoal,
  wallets,
  defaultDate,
}: SavingsGoalDetailViewProps) {
  const router = useRouter();
  const [goal, setGoal] = useState<SavingsGoalDetailDto>(initialGoal);
  const [editOpen, setEditOpen] = useState(false);
  const [contribOpen, setContribOpen] = useState(false);
  const [reversingItem, setReversingItem] =
    useState<SavingsContributionDto | null>(null);
  const [isReversing, setIsReversing] = useState(false);
  const [deleteGoalOpen, setDeleteGoalOpen] = useState(false);
  const [isDeletingGoal, setIsDeletingGoal] = useState(false);

  const pctNum = Math.min(100, Math.max(0, Number(goal.percentage)));

  const handleReverseContribution = async () => {
    if (!reversingItem || isReversing) return;
    setIsReversing(true);
    try {
      const response = await fetch(
        `/api/v1/savings-goals/${goal.id}/contributions/${reversingItem.id}`,
        { method: "DELETE" }
      );
      const json = (await response.json()) as {
        success: boolean;
        data?: { deletedId: string; goal: SavingsGoalDetailDto };
        error?: { message?: string };
      };
      if (!response.ok || !json.success || !json.data) {
        throw new Error(
          json.error?.message || "ไม่สามารถยกเลิกรายการเงินออมได้"
        );
      }

      setGoal((prev) => ({
        ...json.data!.goal,
        contributions: prev.contributions.filter(
          (c) => c.id !== reversingItem.id
        ),
      }));
      toast.success("ยกเลิกรายการเงินออมและปรับยอดเรียบร้อยแล้ว");
      setReversingItem(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
    } finally {
      setIsReversing(false);
    }
  };

  const handleDeleteGoal = async () => {
    setIsDeletingGoal(true);
    try {
      const response = await fetch(`/api/v1/savings-goals/${goal.id}`, {
        method: "DELETE",
      });
      const json = (await response.json()) as {
        success: boolean;
        error?: { message?: string };
      };
      if (!response.ok || !json.success) {
        throw new Error(json.error?.message || "ไม่สามารถดำเนินการได้");
      }
      toast.success("ดำเนินการเรียบร้อยแล้ว");
      router.push("/savings");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
      setIsDeletingGoal(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <Button asChild variant="ghost" size="sm" className="-ml-2 mb-2">
          <Link href="/savings">
            <ArrowLeft className="mr-1.5 size-4" aria-hidden="true" />
            กลับไปหน้าเป้าหมายการออม
          </Link>
        </Button>

        <PageHeader
          title={goal.name}
          description={goal.description || "รายละเอียดและประวัติการออมของเป้าหมายนี้"}
          actions={
            <div className="flex flex-wrap items-center gap-2">
              {goal.status !== "CANCELLED" ? (
                <Button size="sm" onClick={() => setContribOpen(true)}>
                  <Plus className="mr-1.5 size-4" aria-hidden="true" />
                  เพิ่ม / ถอนเงินออม
                </Button>
              ) : null}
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
                onClick={() => setDeleteGoalOpen(true)}
              >
                <Trash2 className="mr-1.5 size-4" aria-hidden="true" />
                {goal.contributionCount > 0 ? "ยกเลิก" : "ลบ"}
              </Button>
            </div>
          }
        />
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle>ความคืบหน้าเป้าหมาย</CardTitle>
              <CardDescription className="mt-1 flex items-center gap-1.5">
                <Calendar className="size-3.5" aria-hidden="true" />
                {goal.targetDate
                  ? `วันที่เป้าหมาย ${formatThaiDate(goal.targetDate)}`
                  : "ไม่กำหนดวันสิ้นสุด"}
              </CardDescription>
            </div>
            <Badge
              variant={goal.status === "COMPLETED" ? "default" : "secondary"}
            >
              {SAVINGS_STATUS_LABELS[goal.status]} · {goal.percentage}%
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
            aria-label={`ความคืบหน้าเป้าหมาย ${goal.name}`}
          >
            <div
              className="h-full rounded-full bg-emerald-600 transition-all dark:bg-emerald-500"
              style={{ width: `${pctNum}%` }}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3 tabular-nums">
            <div>
              <p className="text-xs text-muted-foreground">ออมแล้ว</p>
              <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400">
                {formatCurrency(goal.currentAmount, goal.currency)}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">เป้าหมาย</p>
              <p className="text-xl font-bold text-foreground">
                {formatCurrency(goal.targetAmount, goal.currency)}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">ยังขาดอีก</p>
              <p className="text-xl font-bold text-foreground">
                {formatCurrency(goal.remainingAmount, goal.currency)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>ประวัติการออมและการถอน</CardTitle>
          <CardDescription>
            รายการทั้งหมด {goal.contributions.length} รายการ (ไม่นับเป็นรายจ่ายในรายงาน)
          </CardDescription>
        </CardHeader>
        <CardContent>
          {goal.contributions.length === 0 ? (
            <EmptyState
              icon={PiggyBank}
              title="ยังไม่มีประวัติการออม"
              description="กดปุ่ม เพิ่ม / ถอนเงินออม เพื่อเริ่มบันทึกยอดเงินออมสำหรับเป้าหมายนี้"
              actionLabel={
                goal.status !== "CANCELLED" ? "เพิ่มเงินออมแรก" : undefined
              }
              onAction={
                goal.status !== "CANCELLED"
                  ? () => setContribOpen(true)
                  : undefined
              }
            />
          ) : (
            <ul className="divide-y divide-border" aria-label="ประวัติการออม">
              {goal.contributions.map((item) => {
                const isDeposit = item.type === "CONTRIBUTION";
                return (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        className={`flex size-9 shrink-0 items-center justify-center rounded-lg border border-border ${
                          isDeposit
                            ? "bg-muted text-emerald-600 dark:text-emerald-400"
                            : "bg-destructive/10 text-destructive"
                        }`}
                      >
                        {isDeposit ? (
                          <ArrowDownLeft className="size-4" aria-hidden="true" />
                        ) : (
                          <ArrowUpRight className="size-4" aria-hidden="true" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-foreground">
                          {isDeposit ? "เพิ่มเงินออม" : "ถอนเงินออม"}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {item.wallet.name} · {formatThaiDate(item.movementDate)}
                          {item.note ? ` · ${item.note}` : ""}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <span
                        className={`text-sm font-semibold tabular-nums ${
                          isDeposit
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-destructive"
                        }`}
                      >
                        {isDeposit ? "+" : "-"}
                        {formatCurrency(item.amount, goal.currency)}
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="size-8 text-muted-foreground hover:text-destructive"
                        aria-label="ย้อนรายการเงินออมนี้"
                        onClick={() => setReversingItem(item)}
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </CardContent>
      </Card>

      <SavingsGoalFormDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        editingGoal={goal}
        onSaved={(updated) => {
          setGoal((prev) => ({
            ...updated,
            contributions: prev.contributions,
          }));
        }}
      />

      <ContributionFormDialog
        open={contribOpen}
        onOpenChange={setContribOpen}
        goal={goal}
        wallets={wallets}
        defaultDate={defaultDate}
        onCreated={({ contribution, goal: updatedGoal }) => {
          setGoal((prev) => ({
            ...updatedGoal,
            contributions: [contribution, ...prev.contributions],
          }));
        }}
      />

      <ConfirmationDialog
        open={reversingItem !== null}
        onOpenChange={(open) => {
          if (!open) setReversingItem(null);
        }}
        title="ยืนยันการย้อนรายการเงินออม"
        description={
          reversingItem
            ? `ต้องการย้อนรายการจำนวน ${formatCurrency(reversingItem.amount, goal.currency)} ใช่หรือไม่? ยอดเงินออมสะสมและสถานะเป้าหมายจะถูกคำนวณใหม่ทันที`
            : ""
        }
        confirmLabel="ยืนยันการย้อนรายการ"
        variant="destructive"
        isLoading={isReversing}
        onConfirm={handleReverseContribution}
      />

      <ConfirmationDialog
        open={deleteGoalOpen}
        onOpenChange={setDeleteGoalOpen}
        title={
          goal.contributionCount > 0
            ? "ยืนยันการยกเลิกเป้าหมายการออม"
            : "ยืนยันการลบเป้าหมายการออม"
        }
        description={
          goal.contributionCount > 0
            ? `เป้าหมาย "${goal.name}" มีประวัติการออมแล้ว ระบบจะเปลี่ยนสถานะเป็นยกเลิกเพื่อรักษาประวัติไว้`
            : `ต้องการลบเป้าหมาย "${goal.name}" ใช่หรือไม่?`
        }
        confirmLabel={goal.contributionCount > 0 ? "ยกเลิกเป้าหมาย" : "ลบเป้าหมาย"}
        variant="destructive"
        isLoading={isDeletingGoal}
        onConfirm={handleDeleteGoal}
      />
    </div>
  );
}
