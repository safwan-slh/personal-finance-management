"use client";

import { useState } from "react";
import type { SavingsGoalStatus } from "@prisma/client";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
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
import { Textarea } from "@/components/ui/textarea";
import {
  createSavingsGoalSchema,
  updateSavingsGoalSchema,
} from "@/lib/validations/savings";
import type { SavingsGoalDto } from "@/server/services/savings.service";

export const SAVINGS_STATUS_LABELS: Record<SavingsGoalStatus, string> = {
  ACTIVE: "กำลังออม",
  COMPLETED: "บรรลุเป้าหมาย",
  CANCELLED: "ยกเลิกแล้ว",
};

interface SavingsGoalFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingGoal: SavingsGoalDto | null;
  defaultCurrency?: string;
  onSaved: (goal: SavingsGoalDto) => void;
}

interface FormErrors {
  name?: string;
  targetAmount?: string;
  targetDate?: string;
  description?: string;
  form?: string;
}

export function SavingsGoalFormDialog(props: SavingsGoalFormDialogProps) {
  const { open, onOpenChange, editingGoal } = props;
  const formKey = `${open ? "open" : "closed"}-${editingGoal?.id ?? "new"}`;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {open ? <SavingsGoalFormBody key={formKey} {...props} /> : null}
    </Dialog>
  );
}

function SavingsGoalFormBody({
  onOpenChange,
  editingGoal,
  defaultCurrency = "THB",
  onSaved,
}: SavingsGoalFormDialogProps) {
  const isEdit = editingGoal !== null;

  const [name, setName] = useState(editingGoal?.name ?? "");
  const [targetAmount, setTargetAmount] = useState(
    editingGoal?.targetAmount ?? ""
  );
  const [targetDate, setTargetDate] = useState(editingGoal?.targetDate ?? "");
  const [description, setDescription] = useState(
    editingGoal?.description ?? ""
  );
  const [status, setStatus] = useState<SavingsGoalStatus>(
    editingGoal?.status ?? "ACTIVE"
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const payload = isEdit
      ? {
          name: name.trim(),
          targetAmount: targetAmount.trim(),
          targetDate: targetDate || null,
          description: description.trim() || null,
          status,
        }
      : {
          name: name.trim(),
          targetAmount: targetAmount.trim(),
          currency: defaultCurrency,
          targetDate: targetDate || null,
          description: description.trim() || null,
        };

    const schema = isEdit ? updateSavingsGoalSchema : createSavingsGoalSchema;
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
        ? `/api/v1/savings-goals/${editingGoal.id}`
        : "/api/v1/savings-goals";
      const response = await fetch(url, {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      const json = (await response.json()) as {
        success: boolean;
        data?: SavingsGoalDto;
        error?: { message?: string };
      };

      if (!response.ok || !json.success || !json.data) {
        throw new Error(
          json.error?.message || "ไม่สามารถบันทึกเป้าหมายการออมได้"
        );
      }

      toast.success(
        isEdit
          ? "แก้ไขเป้าหมายการออมเรียบร้อยแล้ว"
          : "สร้างเป้าหมายการออมเรียบร้อยแล้ว"
      );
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
    <DialogContent className="sm:max-w-md">
      <DialogHeader>
        <DialogTitle>
          {isEdit ? "แก้ไขเป้าหมายการออม" : "สร้างเป้าหมายการออมใหม่"}
        </DialogTitle>
        <DialogDescription>
          ตั้งเป้าหมายเงินออมและวันที่คาดหวังเพื่อติดตามความคืบหน้าอย่างเป็นระบบ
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
          <Label htmlFor="goal-name">ชื่อเป้าหมาย</Label>
          <Input
            id="goal-name"
            placeholder="เช่น เงินสำรองฉุกเฉิน 6 เดือน"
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
            <Label htmlFor="goal-target-amount">
              จำนวนเงินเป้าหมาย ({editingGoal?.currency ?? defaultCurrency})
            </Label>
            <Input
              id="goal-target-amount"
              inputMode="decimal"
              placeholder="50000.00"
              value={targetAmount}
              onChange={(e) => setTargetAmount(e.target.value)}
              disabled={isSubmitting}
              className="tabular-nums"
            />
            {errors.targetAmount ? (
              <p className="text-xs text-destructive">{errors.targetAmount}</p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="goal-target-date">วันที่เป้าหมาย (ไม่บังคับ)</Label>
            <Input
              id="goal-target-date"
              type="date"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              disabled={isSubmitting}
              className="tabular-nums"
            />
            {errors.targetDate ? (
              <p className="text-xs text-destructive">{errors.targetDate}</p>
            ) : null}
          </div>
        </div>

        {isEdit ? (
          <div className="space-y-1.5">
            <Label htmlFor="goal-status">สถานะ</Label>
            <Select
              value={status}
              onValueChange={(v) => setStatus(v as SavingsGoalStatus)}
              disabled={isSubmitting}
            >
              <SelectTrigger id="goal-status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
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
        ) : null}

        <div className="space-y-1.5">
          <Label htmlFor="goal-description">รายละเอียด (ไม่บังคับ)</Label>
          <Textarea
            id="goal-description"
            rows={3}
            placeholder="บันทึกรายละเอียดหรือแรงจูงใจของเป้าหมายนี้"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            disabled={isSubmitting}
            maxLength={500}
          />
          {errors.description ? (
            <p className="text-xs text-destructive">{errors.description}</p>
          ) : null}
        </div>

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
              "สร้างเป้าหมาย"
            )}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  );
}
