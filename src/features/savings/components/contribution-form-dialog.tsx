"use client";

import { useState } from "react";
import type { SavingsMovementType } from "@prisma/client";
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
import { formatCurrency } from "@/lib/decimal";
import { createSavingsContributionSchema } from "@/lib/validations/savings";
import type {
  SavingsContributionDto,
  SavingsGoalDto,
} from "@/server/services/savings.service";
import type { WalletDto } from "@/server/services/wallet.service";

interface ContributionFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  goal: SavingsGoalDto | null;
  wallets: WalletDto[];
  defaultDate: string;
  onCreated: (result: {
    contribution: SavingsContributionDto;
    goal: SavingsGoalDto;
  }) => void;
}

interface FormErrors {
  walletId?: string;
  amount?: string;
  movementDate?: string;
  note?: string;
  form?: string;
}

export function ContributionFormDialog(props: ContributionFormDialogProps) {
  const { open, onOpenChange, goal } = props;
  const formKey = `${open ? "open" : "closed"}-${goal?.id ?? "none"}`;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {open && goal ? <ContributionFormBody key={formKey} {...props} goal={goal} /> : null}
    </Dialog>
  );
}

function ContributionFormBody({
  onOpenChange,
  goal,
  wallets,
  defaultDate,
  onCreated,
}: Omit<ContributionFormDialogProps, "goal"> & { goal: SavingsGoalDto }) {
  const compatibleWallets = wallets.filter(
    (w) => w.isActive && w.currency === goal.currency
  );
  const defaultWalletId =
    compatibleWallets.find((w) => w.isDefault)?.id ??
    compatibleWallets[0]?.id ??
    "";

  const [type, setType] = useState<SavingsMovementType>("CONTRIBUTION");
  const [walletId, setWalletId] = useState(defaultWalletId);
  const [amount, setAmount] = useState("");
  const [movementDate, setMovementDate] = useState(defaultDate);
  const [note, setNote] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const parsed = createSavingsContributionSchema.safeParse({
      walletId,
      type,
      amount: amount.trim(),
      movementDate: `${movementDate}T12:00:00+07:00`,
      note: note.trim() || null,
    });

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
      const response = await fetch(
        `/api/v1/savings-goals/${goal.id}/contributions`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(parsed.data),
        }
      );

      const json = (await response.json()) as {
        success: boolean;
        data?: { contribution: SavingsContributionDto; goal: SavingsGoalDto };
        error?: { message?: string };
      };

      if (!response.ok || !json.success || !json.data) {
        throw new Error(
          json.error?.message || "ไม่สามารถบันทึกรายการเงินออมได้"
        );
      }

      toast.success(
        type === "CONTRIBUTION"
          ? "บันทึกเงินออมเรียบร้อยแล้ว"
          : "บันทึกการถอนเงินออมเรียบร้อยแล้ว"
      );
      onCreated(json.data);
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
        <DialogTitle>บันทึกเงินออม — {goal.name}</DialogTitle>
        <DialogDescription>
          ออมแล้ว {formatCurrency(goal.currentAmount, goal.currency)} จากเป้าหมาย{" "}
          {formatCurrency(goal.targetAmount, goal.currency)} (ไม่นับเป็นรายจ่ายในรายงาน)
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

        <div className="grid grid-cols-2 gap-2">
          <Button
            type="button"
            variant={type === "CONTRIBUTION" ? "default" : "outline"}
            size="sm"
            onClick={() => setType("CONTRIBUTION")}
            disabled={isSubmitting}
          >
            เพิ่มเงินออม
          </Button>
          <Button
            type="button"
            variant={type === "WITHDRAWAL" ? "destructive" : "outline"}
            size="sm"
            onClick={() => setType("WITHDRAWAL")}
            disabled={isSubmitting}
          >
            ถอนเงินออม
          </Button>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="contrib-wallet">กระเป๋าเงินที่อ้างอิง</Label>
          <Select
            value={walletId}
            onValueChange={setWalletId}
            disabled={isSubmitting || compatibleWallets.length === 0}
          >
            <SelectTrigger id="contrib-wallet">
              <SelectValue placeholder="เลือกกระเป๋าเงิน" />
            </SelectTrigger>
            <SelectContent>
              {compatibleWallets.map((w) => (
                <SelectItem key={w.id} value={w.id}>
                  {w.name} ({formatCurrency(w.balance, w.currency)})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {compatibleWallets.length === 0 ? (
            <p className="text-xs text-destructive">
              ไม่พบกระเป๋าเงินที่ใช้งานอยู่และใช้สกุลเงิน {goal.currency}
            </p>
          ) : null}
          {errors.walletId ? (
            <p className="text-xs text-destructive">{errors.walletId}</p>
          ) : null}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="contrib-amount">จำนวนเงิน ({goal.currency})</Label>
            <Input
              id="contrib-amount"
              inputMode="decimal"
              placeholder="1000.00"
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
            <Label htmlFor="contrib-date">วันที่</Label>
            <Input
              id="contrib-date"
              type="date"
              value={movementDate}
              onChange={(e) => setMovementDate(e.target.value)}
              disabled={isSubmitting}
              className="tabular-nums"
            />
            {errors.movementDate ? (
              <p className="text-xs text-destructive">{errors.movementDate}</p>
            ) : null}
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="contrib-note">หมายเหตุ (ไม่บังคับ)</Label>
          <Textarea
            id="contrib-note"
            rows={2}
            placeholder="เช่น เงินออมประจำเดือน"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            disabled={isSubmitting}
            maxLength={500}
          />
          {errors.note ? (
            <p className="text-xs text-destructive">{errors.note}</p>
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
          <Button
            type="submit"
            disabled={isSubmitting || compatibleWallets.length === 0}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 size-4 animate-spin" aria-hidden="true" />
                กำลังบันทึก...
              </>
            ) : type === "CONTRIBUTION" ? (
              "บันทึกเงินออม"
            ) : (
              "ยืนยันการถอน"
            )}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  );
}
