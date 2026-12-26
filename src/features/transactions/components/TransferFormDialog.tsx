"use client";

import * as React from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeftRight, ArrowRight, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { Alert, AlertDescription } from "@/components/ui/alert";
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
import { createTransferApi } from "@/features/transfers/api";
import {
  addDecimal,
  formatCurrency,
  isPositiveDecimal,
  subDecimal,
} from "@/lib/decimal";
import { positiveAmountSchema, uuidSchema } from "@/lib/validations/common";
import type { TransferDto } from "@/server/services/transfer.service";
import type { WalletDto } from "@/server/services/wallet.service";

const transferFormSchema = z
  .object({
    fromWalletId: uuidSchema,
    toWalletId: uuidSchema,
    amount: positiveAmountSchema,
    transferDate: z.string().min(1, "กรุณาเลือกวันที่โอนเงิน"),
    description: z
      .string()
      .trim()
      .max(255, "คำอธิบายต้องไม่เกิน 255 ตัวอักษร"),
  })
  .refine((data) => data.fromWalletId !== data.toWalletId, {
    path: ["toWalletId"],
    message: "กระเป๋าเงินต้นทางและปลายทางต้องไม่ซ้ำกัน",
  });

type TransferFormValues = z.infer<typeof transferFormSchema>;

function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export interface TransferFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  wallets: WalletDto[];
  onSaved: (transfer: TransferDto) => void;
}

export function TransferFormDialog({
  open,
  onOpenChange,
  wallets,
  onSaved,
}: TransferFormDialogProps) {
  const [confirmStep, setConfirmStep] = React.useState(false);
  const [idempotencyKey, setIdempotencyKey] = React.useState(() =>
    crypto.randomUUID()
  );

  const activeWallets = React.useMemo(
    () => wallets.filter((w) => w.isActive),
    [wallets]
  );

  const defaultFromId = React.useMemo(() => {
    const def = activeWallets.find((w) => w.isDefault);
    return def?.id ?? activeWallets[0]?.id ?? "";
  }, [activeWallets]);

  const defaultToId = React.useMemo(() => {
    const fromWallet = activeWallets.find((w) => w.id === defaultFromId);
    const sameCurrencyOther = activeWallets.find(
      (w) =>
        w.id !== defaultFromId &&
        (!fromWallet || w.currency === fromWallet.currency)
    );
    return (
      sameCurrencyOther?.id ??
      activeWallets.find((w) => w.id !== defaultFromId)?.id ??
      ""
    );
  }, [activeWallets, defaultFromId]);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    control,
    trigger,
    formState: { errors, isSubmitting },
  } = useForm<TransferFormValues>({
    resolver: zodResolver(transferFormSchema),
    defaultValues: {
      fromWalletId: defaultFromId,
      toWalletId: defaultToId,
      amount: "",
      transferDate: getTodayDateString(),
      description: "",
    },
  });

  React.useEffect(() => {
    if (open) {
      reset({
        fromWalletId: defaultFromId,
        toWalletId: defaultToId,
        amount: "",
        transferDate: getTodayDateString(),
        description: "",
      });
    }
  }, [open, defaultFromId, defaultToId, reset]);

  function handleDialogOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      setConfirmStep(false);
      setIdempotencyKey(crypto.randomUUID());
    }
    onOpenChange(nextOpen);
  }

  const fromWalletId = useWatch({ control, name: "fromWalletId" });
  const toWalletId = useWatch({ control, name: "toWalletId" });
  const amount = useWatch({ control, name: "amount" });
  const transferDate = useWatch({ control, name: "transferDate" });
  const description = useWatch({ control, name: "description" });

  const fromWallet = activeWallets.find((w) => w.id === fromWalletId);
  const toWallet = activeWallets.find((w) => w.id === toWalletId);

  const currencyMismatch = Boolean(
    fromWallet && toWallet && fromWallet.currency !== toWallet.currency
  );

  const hasValidAmount = React.useMemo(() => {
    if (!amount || !/^\d{1,15}(\.\d{1,4})?$/.test(amount.trim())) return false;
    try {
      return isPositiveDecimal(amount.trim());
    } catch {
      return false;
    }
  }, [amount]);

  const projectedBalances = React.useMemo(() => {
    if (!fromWallet || !toWallet || !hasValidAmount || currencyMismatch) {
      return null;
    }
    try {
      return {
        fromAfter: subDecimal(fromWallet.balance, amount.trim()).toFixed(2),
        toAfter: addDecimal(toWallet.balance, amount.trim()).toFixed(2),
      };
    } catch {
      return null;
    }
  }, [fromWallet, toWallet, amount, hasValidAmount, currencyMismatch]);

  function handleSwapWallets() {
    setValue("fromWalletId", toWalletId, { shouldValidate: true });
    setValue("toWalletId", fromWalletId, { shouldValidate: true });
  }

  async function handleProceedToConfirm() {
    const valid = await trigger();
    if (!valid || currencyMismatch) return;
    setConfirmStep(true);
  }

  async function onSubmit(values: TransferFormValues) {
    if (currencyMismatch) {
      toast.error("ไม่สามารถโอนเงินข้ามสกุลเงินได้");
      return;
    }

    try {
      const isoDate = new Date(
        `${values.transferDate}T12:00:00.000Z`
      ).toISOString();

      const saved = await createTransferApi(
        {
          fromWalletId: values.fromWalletId,
          toWalletId: values.toWalletId,
          amount: values.amount,
          transferDate: isoDate,
          description: values.description || null,
        },
        idempotencyKey
      );

      toast.success("โอนเงินระหว่างกระเป๋าเงินเรียบร้อยแล้ว");
      setConfirmStep(false);
      setIdempotencyKey(crypto.randomUUID());
      onSaved(saved);
      onOpenChange(false);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "ไม่สามารถโอนเงินได้"
      );
    }
  }

  const notEnoughWallets = activeWallets.length < 2;

  return (
    <Dialog open={open} onOpenChange={handleDialogOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {confirmStep ? "ยืนยันการโอนเงิน" : "โอนเงินระหว่างกระเป๋าเงิน"}
          </DialogTitle>
          <DialogDescription>
            {confirmStep
              ? "กรุณาตรวจสอบรายละเอียดก่อนยืนยัน การโอนเงินจะไม่ถูกนับเป็นรายรับหรือรายจ่าย"
              : "ย้ายยอดเงินระหว่างกระเป๋าเงินของคุณที่ใช้สกุลเงินเดียวกันอย่างปลอดภัย"}
          </DialogDescription>
        </DialogHeader>

        {notEnoughWallets ? (
          <Alert>
            <AlertDescription>
              คุณต้องมีกระเป๋าเงินที่เปิดใช้งานอย่างน้อย 2 กระเป๋าจึงจะสามารถโอนเงินระหว่างกันได้
            </AlertDescription>
          </Alert>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {!confirmStep ? (
              <>
                <div className="space-y-3">
                  <div className="space-y-2">
                    <Label htmlFor="transfer-from">กระเป๋าเงินต้นทาง</Label>
                    <Select
                      value={fromWalletId}
                      onValueChange={(value) =>
                        setValue("fromWalletId", value, {
                          shouldValidate: true,
                        })
                      }
                      disabled={isSubmitting}
                    >
                      <SelectTrigger id="transfer-from" className="w-full">
                        <SelectValue placeholder="เลือกกระเป๋าต้นทาง" />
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
                    {errors.fromWalletId && (
                      <p className="text-xs text-destructive">
                        {errors.fromWalletId.message}
                      </p>
                    )}
                  </div>

                  <div className="flex justify-center">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleSwapWallets}
                      disabled={isSubmitting}
                      aria-label="สลับกระเป๋าต้นทางและปลายทาง"
                    >
                      <ArrowLeftRight className="mr-1.5 size-3.5" />
                      สลับกระเป๋าเงิน
                    </Button>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="transfer-to">กระเป๋าเงินปลายทาง</Label>
                    <Select
                      value={toWalletId}
                      onValueChange={(value) =>
                        setValue("toWalletId", value, { shouldValidate: true })
                      }
                      disabled={isSubmitting}
                    >
                      <SelectTrigger id="transfer-to" className="w-full">
                        <SelectValue placeholder="เลือกกระเป๋าปลายทาง" />
                      </SelectTrigger>
                      <SelectContent>
                        {activeWallets.map((wallet) => (
                          <SelectItem
                            key={wallet.id}
                            value={wallet.id}
                            disabled={wallet.id === fromWalletId}
                          >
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
                    {errors.toWalletId && (
                      <p className="text-xs text-destructive">
                        {errors.toWalletId.message}
                      </p>
                    )}
                  </div>
                </div>

                {currencyMismatch && fromWallet && toWallet && (
                  <Alert variant="destructive">
                    <AlertDescription>
                      ไม่สามารถโอนเงินข้ามสกุลเงินได้ ({fromWallet.currency} →{" "}
                      {toWallet.currency}) กรุณาเลือกกระเป๋าเงินที่ใช้สกุลเงินเดียวกัน
                    </AlertDescription>
                  </Alert>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="transfer-amount">จำนวนเงินที่โอน</Label>
                    <Input
                      id="transfer-amount"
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
                    <Label htmlFor="transfer-date">วันที่โอน</Label>
                    <Input
                      id="transfer-date"
                      type="date"
                      className="tabular-nums"
                      disabled={isSubmitting}
                      {...register("transferDate")}
                    />
                    {errors.transferDate && (
                      <p className="text-xs text-destructive">
                        {errors.transferDate.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="transfer-desc">คำอธิบาย (ไม่บังคับ)</Label>
                  <Input
                    id="transfer-desc"
                    placeholder="เช่น โอนเงินออมประจำเดือน, เติมเงินอีวอลเล็ต"
                    disabled={isSubmitting}
                    {...register("description")}
                  />
                  {errors.description && (
                    <p className="text-xs text-destructive">
                      {errors.description.message}
                    </p>
                  )}
                </div>

                {/* Live Transfer Summary */}
                {fromWallet && toWallet && projectedBalances && (
                  <div className="space-y-2 rounded-lg border border-border bg-muted/40 p-3 text-sm">
                    <div className="flex items-center justify-between gap-2 font-medium text-foreground">
                      <span className="truncate">{fromWallet.name}</span>
                      <ArrowRight className="size-4 shrink-0 text-blue-600 dark:text-blue-400" />
                      <span className="truncate">{toWallet.name}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                      <div>
                        ยอดคงเหลือหลังโอน (ต้นทาง):
                        <p className="font-medium text-foreground tabular-nums">
                          {formatCurrency(
                            projectedBalances.fromAfter,
                            fromWallet.currency
                          )}
                        </p>
                      </div>
                      <div className="text-right">
                        ยอดคงเหลือหลังโอน (ปลายทาง):
                        <p className="font-medium text-foreground tabular-nums">
                          {formatCurrency(
                            projectedBalances.toAfter,
                            toWallet.currency
                          )}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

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
                    type="button"
                    disabled={isSubmitting || currencyMismatch}
                    onClick={() => void handleProceedToConfirm()}
                  >
                    ตรวจสอบข้อมูล
                  </Button>
                </DialogFooter>
              </>
            ) : (
              <>
                {fromWallet && toWallet && projectedBalances && (
                  <div className="space-y-3 rounded-xl border border-border bg-muted/40 p-4 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">จำนวนเงิน</span>
                      <span className="text-lg font-bold text-blue-600 tabular-nums dark:text-blue-400">
                        {formatCurrency(amount, fromWallet.currency)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">จากกระเป๋า</span>
                      <span className="font-medium">{fromWallet.name}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">ไปยังกระเป๋า</span>
                      <span className="font-medium">{toWallet.name}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">วันที่โอน</span>
                      <span className="tabular-nums">{transferDate}</span>
                    </div>
                    {description && (
                      <div className="flex items-center justify-between gap-4">
                        <span className="shrink-0 text-muted-foreground">
                          คำอธิบาย
                        </span>
                        <span className="truncate text-right">
                          {description}
                        </span>
                      </div>
                    )}
                    <div className="grid grid-cols-2 gap-2 border-t border-border pt-3 text-xs">
                      <div>
                        <span className="text-muted-foreground">
                          ต้นทางหลังโอน
                        </span>
                        <p className="font-medium tabular-nums">
                          {formatCurrency(
                            projectedBalances.fromAfter,
                            fromWallet.currency
                          )}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="text-muted-foreground">
                          ปลายทางหลังโอน
                        </span>
                        <p className="font-medium tabular-nums">
                          {formatCurrency(
                            projectedBalances.toAfter,
                            toWallet.currency
                          )}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                <DialogFooter className="pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    disabled={isSubmitting}
                    onClick={() => setConfirmStep(false)}
                  >
                    ย้อนกลับแก้ไข
                  </Button>
                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting && (
                      <Loader2 className="mr-2 size-4 animate-spin" />
                    )}
                    ยืนยันการโอนเงิน
                  </Button>
                </DialogFooter>
              </>
            )}
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
