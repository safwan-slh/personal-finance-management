"use client";

import * as React from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowDownLeft, ArrowUpRight, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { FinanceIcon } from "@/components/shared/finance-icon";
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
  createTransactionApi,
  updateTransactionApi,
} from "@/features/transactions/api";
import { formatCurrency } from "@/lib/decimal";
import { cn } from "@/lib/utils";
import { positiveAmountSchema, uuidSchema } from "@/lib/validations/common";
import { transactionTypeSchema } from "@/lib/validations/transaction";
import type { CategoryDto } from "@/server/services/category.service";
import type { TransactionDto } from "@/server/services/transaction.service";
import type { WalletDto } from "@/server/services/wallet.service";

const NO_CATEGORY_VALUE = "__NONE__";

const transactionFormSchema = z.object({
  type: transactionTypeSchema,
  amount: positiveAmountSchema,
  walletId: uuidSchema,
  categoryId: z.string(),
  transactionDate: z.string().min(1, "กรุณาเลือกวันที่ทำรายการ"),
  description: z
    .string()
    .trim()
    .max(255, "คำอธิบายต้องไม่เกิน 255 ตัวอักษร"),
  note: z.string().trim().max(1000, "หมายเหตุต้องไม่เกิน 1,000 ตัวอักษร"),
});

type TransactionFormValues = z.infer<typeof transactionFormSchema>;

function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function isoToDateInput(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return getTodayDateString();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export interface TransactionFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  transaction?: TransactionDto | null;
  wallets: WalletDto[];
  categories: CategoryDto[];
  onSaved: (transaction: TransactionDto) => void;
}

export function TransactionFormDialog({
  open,
  onOpenChange,
  transaction,
  wallets,
  categories,
  onSaved,
}: TransactionFormDialogProps) {
  const isEditing = Boolean(transaction);
  const [idempotencyKey, setIdempotencyKey] = React.useState(() =>
    crypto.randomUUID()
  );

  const activeWallets = React.useMemo(
    () => wallets.filter((w) => w.isActive),
    [wallets]
  );

  const defaultWalletId = React.useMemo(() => {
    const def = activeWallets.find((w) => w.isDefault);
    return def?.id ?? activeWallets[0]?.id ?? "";
  }, [activeWallets]);

  const defaultValues: TransactionFormValues = React.useMemo(
    () =>
      transaction
        ? {
            type: transaction.type,
            amount: transaction.amount,
            walletId: transaction.walletId,
            categoryId: transaction.categoryId ?? NO_CATEGORY_VALUE,
            transactionDate: isoToDateInput(transaction.transactionDate),
            description: transaction.description ?? "",
            note: transaction.note ?? "",
          }
        : {
            type: "EXPENSE",
            amount: "",
            walletId: defaultWalletId,
            categoryId: NO_CATEGORY_VALUE,
            transactionDate: getTodayDateString(),
            description: "",
            note: "",
          },
    [transaction, defaultWalletId]
  );

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm<TransactionFormValues>({
    resolver: zodResolver(transactionFormSchema),
    defaultValues,
  });

  React.useEffect(() => {
    if (open) {
      reset(defaultValues);
    }
  }, [open, defaultValues, reset]);

  function handleDialogOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      setIdempotencyKey(crypto.randomUUID());
    }
    onOpenChange(nextOpen);
  }

  const selectedType = useWatch({ control, name: "type" });
  const selectedWalletId = useWatch({ control, name: "walletId" });
  const selectedCategoryId = useWatch({ control, name: "categoryId" });

  const availableCategories = React.useMemo(
    () =>
      categories.filter((c) => c.isActive && c.type === selectedType),
    [categories, selectedType]
  );

  function handleTypeChange(nextType: "INCOME" | "EXPENSE") {
    if (isEditing) return;
    setValue("type", nextType, { shouldValidate: true });
    const currentCat = categories.find((c) => c.id === selectedCategoryId);
    if (currentCat && currentCat.type !== nextType) {
      setValue("categoryId", NO_CATEGORY_VALUE, { shouldValidate: true });
    }
  }

  async function onSubmit(values: TransactionFormValues) {
    try {
      const normalizedCategoryId =
        values.categoryId === NO_CATEGORY_VALUE ? null : values.categoryId;
      const isoDate = new Date(`${values.transactionDate}T12:00:00.000Z`).toISOString();

      const saved = transaction
        ? await updateTransactionApi(transaction.id, {
            amount: values.amount,
            walletId: values.walletId,
            categoryId: normalizedCategoryId,
            transactionDate: isoDate,
            description: values.description || null,
            note: values.note || null,
          })
        : await createTransactionApi(
            {
              type: values.type,
              amount: values.amount,
              walletId: values.walletId,
              categoryId: normalizedCategoryId,
              transactionDate: isoDate,
              description: values.description || null,
              note: values.note || null,
            },
            idempotencyKey
          );

      toast.success(
        isEditing ? "แก้ไขรายการธุรกรรมเรียบร้อยแล้ว" : "บันทึกรายการธุรกรรมเรียบร้อยแล้ว"
      );
      setIdempotencyKey(crypto.randomUUID());
      onSaved(saved);
      onOpenChange(false);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "ไม่สามารถบันทึกรายการธุรกรรมได้"
      );
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleDialogOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "แก้ไขรายการธุรกรรม" : "บันทึกรายรับ / รายจ่าย"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "ปรับปรุงรายละเอียดรายการ ยอดคงเหลือของกระเป๋าเงินจะอัปเดตอัตโนมัติ"
              : "บันทึกรายรับหรือรายจ่ายเพื่อติดตามกระแสเงินสดและยอดคงเหลืออย่างแม่นยำ"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label>ประเภทธุรกรรม</Label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={isSubmitting || isEditing}
                onClick={() => handleTypeChange("EXPENSE")}
                aria-pressed={selectedType === "EXPENSE"}
                className={cn(
                  "flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-medium transition-colors",
                  selectedType === "EXPENSE"
                    ? "border-destructive/40 bg-destructive/10 text-destructive"
                    : "border-border bg-background text-muted-foreground hover:bg-muted",
                  isEditing && "cursor-not-allowed opacity-60"
                )}
              >
                <ArrowUpRight className="size-4" />
                รายจ่าย
              </button>
              <button
                type="button"
                disabled={isSubmitting || isEditing}
                onClick={() => handleTypeChange("INCOME")}
                aria-pressed={selectedType === "INCOME"}
                className={cn(
                  "flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-medium transition-colors",
                  selectedType === "INCOME"
                    ? "border-emerald-600/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                    : "border-border bg-background text-muted-foreground hover:bg-muted",
                  isEditing && "cursor-not-allowed opacity-60"
                )}
              >
                <ArrowDownLeft className="size-4" />
                รายรับ
              </button>
            </div>
            {isEditing && (
              <p className="text-xs text-muted-foreground">
                ไม่สามารถเปลี่ยนประเภทธุรกรรมหลังบันทึกได้ หากต้องการเปลี่ยนให้ลบรายการนี้แล้วสร้างใหม่
              </p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="tx-amount">จำนวนเงิน</Label>
              <Input
                id="tx-amount"
                type="text"
                inputMode="decimal"
                placeholder="0.00"
                className="tabular-nums"
                disabled={isSubmitting}
                {...register("amount")}
              />
              {errors.amount && (
                <p className="text-xs text-destructive">
                  {errors.amount.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="tx-date">วันที่ทำรายการ</Label>
              <Input
                id="tx-date"
                type="date"
                className="tabular-nums"
                disabled={isSubmitting}
                {...register("transactionDate")}
              />
              {errors.transactionDate && (
                <p className="text-xs text-destructive">
                  {errors.transactionDate.message}
                </p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="tx-wallet">กระเป๋าเงิน</Label>
              <Select
                value={selectedWalletId}
                onValueChange={(value) =>
                  setValue("walletId", value, { shouldValidate: true })
                }
                disabled={isSubmitting || activeWallets.length === 0}
              >
                <SelectTrigger id="tx-wallet" className="w-full">
                  <SelectValue placeholder="เลือกกระเป๋าเงิน" />
                </SelectTrigger>
                <SelectContent>
                  {activeWallets.map((wallet) => (
                    <SelectItem key={wallet.id} value={wallet.id}>
                      <span className="flex items-center gap-2">
                        <span>{wallet.name}</span>
                        <span className="text-xs text-muted-foreground tabular-nums">
                          ({formatCurrency(wallet.balance, wallet.currency)})
                        </span>
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.walletId && (
                <p className="text-xs text-destructive">
                  {errors.walletId.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="tx-category">หมวดหมู่</Label>
              <Select
                value={selectedCategoryId}
                onValueChange={(value) =>
                  setValue("categoryId", value, { shouldValidate: true })
                }
                disabled={isSubmitting}
              >
                <SelectTrigger id="tx-category" className="w-full">
                  <SelectValue placeholder="เลือกหมวดหมู่" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NO_CATEGORY_VALUE}>
                    ไม่ระบุหมวดหมู่
                  </SelectItem>
                  {availableCategories.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      <span className="flex items-center gap-2">
                        <FinanceIcon
                          name={category.icon}
                          className="size-3.5 text-muted-foreground"
                        />
                        <span>{category.name}</span>
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="tx-description">คำอธิบายรายการ</Label>
            <Input
              id="tx-description"
              placeholder={
                selectedType === "INCOME"
                  ? "เช่น เงินเดือนประจำเดือน, รายได้ฟรีแลนซ์"
                  : "เช่น อาหารกลางวัน, ค่าเดินทาง"
              }
              disabled={isSubmitting}
              {...register("description")}
            />
            {errors.description && (
              <p className="text-xs text-destructive">
                {errors.description.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="tx-note">หมายเหตุเพิ่มเติม (ไม่บังคับ)</Label>
            <Textarea
              id="tx-note"
              rows={2}
              placeholder="รายละเอียดเพิ่มเติม..."
              disabled={isSubmitting}
              {...register("note")}
            />
            {errors.note && (
              <p className="text-xs text-destructive">{errors.note.message}</p>
            )}
          </div>

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={() => onOpenChange(false)}
            >
              ยกเลิก
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting || activeWallets.length === 0}
            >
              {isSubmitting && <Loader2 className="mr-2 size-4 animate-spin" />}
              {isEditing ? "บันทึกการแก้ไข" : "บันทึกรายการ"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
