"use client";

import { useState } from "react";
import type { BudgetPeriod } from "@prisma/client";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { FinanceIcon } from "@/components/shared/finance-icon";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createBudgetSchema, updateBudgetSchema } from "@/lib/validations/budget";
import type { BudgetDto } from "@/server/services/budget.service";
import type { CategoryDto } from "@/server/services/category.service";

export const BUDGET_PERIOD_LABELS: Record<BudgetPeriod, string> = {
  WEEKLY: "รายสัปดาห์",
  MONTHLY: "รายเดือน",
  YEARLY: "รายปี",
  CUSTOM: "กำหนดเอง",
};

interface BudgetFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingBudget: BudgetDto | null;
  expenseCategories: CategoryDto[];
  defaultStartDate: string;
  defaultEndDate: string;
  onSaved: (budget: BudgetDto) => void;
}

interface FormErrors {
  name?: string;
  amount?: string;
  startDate?: string;
  endDate?: string;
  alertThreshold?: string;
  form?: string;
}

export function BudgetFormDialog(props: BudgetFormDialogProps) {
  const { open, onOpenChange, editingBudget } = props;
  const formKey = `${open ? "open" : "closed"}-${editingBudget?.id ?? "new"}`;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {open ? <BudgetFormDialogBody key={formKey} {...props} /> : null}
    </Dialog>
  );
}

function BudgetFormDialogBody({
  onOpenChange,
  editingBudget,
  expenseCategories,
  defaultStartDate,
  defaultEndDate,
  onSaved,
}: BudgetFormDialogProps) {
  const isEdit = editingBudget !== null;

  const [name, setName] = useState(editingBudget?.name ?? "");
  const [amount, setAmount] = useState(editingBudget?.amount ?? "");
  const [period, setPeriod] = useState<BudgetPeriod>(
    editingBudget?.period ?? "MONTHLY"
  );
  const [startDate, setStartDate] = useState(
    editingBudget?.startDate ?? defaultStartDate
  );
  const [endDate, setEndDate] = useState(
    editingBudget?.endDate ?? defaultEndDate
  );
  const [alertThreshold, setAlertThreshold] = useState(
    editingBudget ? String(editingBudget.alertThreshold) : "80"
  );
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<string[]>(
    editingBudget ? editingBudget.categories.map((c) => c.id) : []
  );
  const [isActive, setIsActive] = useState(editingBudget?.isActive ?? true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});

  const toggleCategory = (categoryId: string) => {
    setSelectedCategoryIds((prev) =>
      prev.includes(categoryId)
        ? prev.filter((id) => id !== categoryId)
        : [...prev, categoryId]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const payload = {
      name: name.trim(),
      amount: amount.trim(),
      period,
      startDate,
      endDate,
      alertThreshold: Number(alertThreshold),
      categoryIds: selectedCategoryIds,
      isActive,
    };

    const schema = isEdit ? updateBudgetSchema : createBudgetSchema;
    const parsed = schema.safeParse(payload);
    if (!parsed.success) {
      const nextErrors: FormErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof FormErrors | undefined;
        if (key && !nextErrors[key]) {
          nextErrors[key] = issue.message;
        } else if (!nextErrors.form) {
          nextErrors.form = issue.message;
        }
      }
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      const url = isEdit
        ? `/api/v1/budgets/${editingBudget.id}`
        : "/api/v1/budgets";
      const response = await fetch(url, {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      const json = (await response.json()) as {
        success: boolean;
        data?: BudgetDto;
        error?: { message?: string };
      };

      if (!response.ok || !json.success || !json.data) {
        throw new Error(
          json.error?.message || "ไม่สามารถบันทึกงบประมาณได้ กรุณาลองใหม่อีกครั้ง"
        );
      }

      toast.success(isEdit ? "แก้ไขงบประมาณเรียบร้อยแล้ว" : "สร้างงบประมาณเรียบร้อยแล้ว");
      onSaved(json.data);
      onOpenChange(false);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "เกิดข้อผิดพลาดในการบันทึกข้อมูล";
      setErrors({ form: msg });
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? "แก้ไขงบประมาณ" : "สร้างงบประมาณใหม่"}
          </DialogTitle>
          <DialogDescription>
            กำหนดวงเงินรายจ่ายและหมวดหมู่ที่ต้องการติดตาม (หากไม่เลือกหมวดหมู่จะนับรวมรายจ่ายทุกหมวด)
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {errors.form ? (
            <p
              role="alert"
              className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive"
            >
              {errors.form}
            </p>
          ) : null}

          <div className="space-y-1.5">
            <Label htmlFor="budget-name">ชื่องบประมาณ</Label>
            <Input
              id="budget-name"
              placeholder="เช่น งบค่าอาหารประจำเดือน"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={isSubmitting}
              maxLength={100}
            />
            {errors.name ? (
              <p className="text-xs text-destructive">{errors.name}</p>
            ) : null}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="budget-amount">วงเงินงบประมาณ (THB)</Label>
              <Input
                id="budget-amount"
                inputMode="decimal"
                placeholder="5000.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                disabled={isSubmitting}
                className="tabular-nums"
              />
              {errors.amount ? (
                <p className="text-xs text-destructive">{errors.amount}</p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="budget-period">รอบงบประมาณ</Label>
              <Select
                value={period}
                onValueChange={(value) => setPeriod(value as BudgetPeriod)}
                disabled={isSubmitting}
              >
                <SelectTrigger id="budget-period">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(BUDGET_PERIOD_LABELS) as BudgetPeriod[]).map(
                    (key) => (
                      <SelectItem key={key} value={key}>
                        {BUDGET_PERIOD_LABELS[key]}
                      </SelectItem>
                    )
                  )}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="budget-start-date">วันเริ่มต้น</Label>
              <Input
                id="budget-start-date"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                disabled={isSubmitting}
                className="tabular-nums"
              />
              {errors.startDate ? (
                <p className="text-xs text-destructive">{errors.startDate}</p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="budget-end-date">วันสิ้นสุด</Label>
              <Input
                id="budget-end-date"
                type="date"
                value={endDate}
                min={startDate || undefined}
                onChange={(e) => setEndDate(e.target.value)}
                disabled={isSubmitting}
                className="tabular-nums"
              />
              {errors.endDate ? (
                <p className="text-xs text-destructive">{errors.endDate}</p>
              ) : null}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="budget-threshold">
              แจ้งเตือนเมื่อใช้ครบ (%)
            </Label>
            <Input
              id="budget-threshold"
              type="number"
              min={1}
              max={100}
              value={alertThreshold}
              onChange={(e) => setAlertThreshold(e.target.value)}
              disabled={isSubmitting}
              className="tabular-nums"
            />
            {errors.alertThreshold ? (
              <p className="text-xs text-destructive">{errors.alertThreshold}</p>
            ) : null}
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>หมวดหมู่รายจ่ายที่ผูกกับงบ (ไม่บังคับ)</Label>
              <span className="text-xs text-muted-foreground tabular-nums">
                เลือกแล้ว {selectedCategoryIds.length} หมวด
              </span>
            </div>
            <div className="grid max-h-44 grid-cols-1 gap-2 overflow-y-auto rounded-lg border border-border p-3 sm:grid-cols-2">
              {expenseCategories.length === 0 ? (
                <p className="col-span-full text-xs text-muted-foreground">
                  ยังไม่มีหมวดหมู่รายจ่าย
                </p>
              ) : (
                expenseCategories.map((cat) => {
                  const checked = selectedCategoryIds.includes(cat.id);
                  return (
                    <label
                      key={cat.id}
                      className="flex cursor-pointer items-center gap-2 rounded-md p-1.5 text-sm hover:bg-accent"
                    >
                      <Checkbox
                        checked={checked}
                        onCheckedChange={() => toggleCategory(cat.id)}
                        disabled={isSubmitting}
                      />
                      <FinanceIcon
                        name={cat.icon ?? "tag"}
                        className="size-3.5 shrink-0 text-muted-foreground"
                      />
                      <span className="truncate">{cat.name}</span>
                    </label>
                  );
                })
              )}
            </div>
          </div>

          {isEdit ? (
            <label className="flex cursor-pointer items-center gap-2 text-sm">
              <Checkbox
                checked={isActive}
                onCheckedChange={(v) => setIsActive(Boolean(v))}
                disabled={isSubmitting}
              />
              <span>เปิดใช้งานงบประมาณนี้</span>
            </label>
          ) : null}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              ยกเลิก
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 size-4 animate-spin" aria-hidden="true" />
                  กำลังบันทึก...
                </>
              ) : isEdit ? (
                "บันทึกการแก้ไข"
              ) : (
                "สร้างงบประมาณ"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
  );
}
