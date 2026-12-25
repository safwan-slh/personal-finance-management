"use client";

import * as React from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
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
import {
  FINANCE_COLOR_PALETTE,
  WALLET_ICON_OPTIONS,
  WALLET_TYPE_MAP,
  WALLET_TYPES,
} from "@/constants/finance";
import { createWalletApi, updateWalletApi } from "@/features/wallets/api";
import { currencyCodeSchema, nonNegativeAmountSchema } from "@/lib/validations/common";
import {
  hexColorSchema,
  iconNameSchema,
  walletTypeSchema,
} from "@/lib/validations/wallet";
import { cn } from "@/lib/utils";
import type { WalletDto } from "@/server/services/wallet.service";

const CURRENCY_OPTIONS = ["THB", "USD", "EUR", "JPY", "GBP", "SGD"] as const;

const walletFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "กรุณากรอกชื่อกระเป๋าเงิน")
    .max(100, "ชื่อกระเป๋าเงินต้องไม่เกิน 100 ตัวอักษร"),
  type: walletTypeSchema,
  currency: currencyCodeSchema,
  openingBalance: nonNegativeAmountSchema,
  icon: iconNameSchema,
  color: hexColorSchema,
  isDefault: z.boolean(),
});

type WalletFormValues = z.infer<typeof walletFormSchema>;

export interface WalletFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  wallet?: WalletDto | null;
  onSaved: (wallet: WalletDto) => void;
}

export function WalletFormDialog({
  open,
  onOpenChange,
  wallet,
  onSaved,
}: WalletFormDialogProps) {
  const isEditing = Boolean(wallet);

  const defaultValues: WalletFormValues = React.useMemo(
    () =>
      wallet
        ? {
            name: wallet.name,
            type: wallet.type,
            currency: wallet.currency,
            openingBalance: wallet.openingBalance,
            icon: wallet.icon || WALLET_TYPE_MAP[wallet.type].defaultIcon,
            color: wallet.color || WALLET_TYPE_MAP[wallet.type].defaultColor,
            isDefault: wallet.isDefault,
          }
        : {
            name: "",
            type: "CASH",
            currency: "THB",
            openingBalance: "0.00",
            icon: WALLET_TYPE_MAP.CASH.defaultIcon,
            color: WALLET_TYPE_MAP.CASH.defaultColor,
            isDefault: false,
          },
    [wallet]
  );

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm<WalletFormValues>({
    resolver: zodResolver(walletFormSchema),
    defaultValues,
  });

  React.useEffect(() => {
    if (open) {
      reset(defaultValues);
    }
  }, [open, defaultValues, reset]);

  const selectedType = useWatch({ control, name: "type" });
  const selectedCurrency = useWatch({ control, name: "currency" });
  const selectedIcon = useWatch({ control, name: "icon" });
  const selectedColor = useWatch({ control, name: "color" });
  const isDefault = useWatch({ control, name: "isDefault" });

  function handleTypeChange(nextType: WalletFormValues["type"]) {
    setValue("type", nextType, { shouldValidate: true });
    if (!isEditing) {
      const meta = WALLET_TYPE_MAP[nextType];
      setValue("icon", meta.defaultIcon, { shouldValidate: true });
      setValue("color", meta.defaultColor, { shouldValidate: true });
    }
  }

  async function onSubmit(values: WalletFormValues) {
    try {
      const saved = wallet
        ? await updateWalletApi(wallet.id, {
            name: values.name,
            type: values.type,
            currency: values.currency,
            openingBalance: values.openingBalance,
            icon: values.icon,
            color: values.color,
            isDefault: values.isDefault,
          })
        : await createWalletApi({
            name: values.name,
            type: values.type,
            currency: values.currency,
            openingBalance: values.openingBalance,
            icon: values.icon,
            color: values.color,
            isDefault: values.isDefault,
          });

      toast.success(
        isEditing ? "แก้ไขกระเป๋าเงินเรียบร้อยแล้ว" : "สร้างกระเป๋าเงินเรียบร้อยแล้ว"
      );
      onSaved(saved);
      onOpenChange(false);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "ไม่สามารถบันทึกกระเป๋าเงินได้"
      );
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "แก้ไขกระเป๋าเงิน" : "เพิ่มกระเป๋าเงินใหม่"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "ปรับปรุงรายละเอียดกระเป๋าเงินของคุณ ยอดตั้งต้นจะไม่ถูกนับเป็นรายรับในรายงาน"
              : "สร้างกระเป๋าเงินสด บัญชีธนาคาร อีวอลเล็ต หรือบัตรเครดิตเพื่อติดตามยอดคงเหลือ"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="wallet-name">ชื่อกระเป๋าเงิน</Label>
            <Input
              id="wallet-name"
              placeholder="เช่น บัญชีออมทรัพย์กสิกร, กระเป๋าเงินสด"
              disabled={isSubmitting}
              {...register("name")}
            />
            {errors.name && (
              <p className="text-xs text-destructive">{errors.name.message}</p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="wallet-type">ประเภทกระเป๋าเงิน</Label>
              <Select
                value={selectedType}
                onValueChange={(value) =>
                  handleTypeChange(value as WalletFormValues["type"])
                }
                disabled={isSubmitting}
              >
                <SelectTrigger id="wallet-type" className="w-full">
                  <SelectValue placeholder="เลือกประเภท" />
                </SelectTrigger>
                <SelectContent>
                  {WALLET_TYPES.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.type && (
                <p className="text-xs text-destructive">{errors.type.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="wallet-currency">สกุลเงิน</Label>
              <Select
                value={selectedCurrency}
                onValueChange={(value) =>
                  setValue("currency", value, { shouldValidate: true })
                }
                disabled={isSubmitting}
              >
                <SelectTrigger id="wallet-currency" className="w-full">
                  <SelectValue placeholder="เลือกสกุลเงิน" />
                </SelectTrigger>
                <SelectContent>
                  {CURRENCY_OPTIONS.map((code) => (
                    <SelectItem key={code} value={code}>
                      {code}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.currency && (
                <p className="text-xs text-destructive">{errors.currency.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="wallet-opening-balance">ยอดเงินตั้งต้น</Label>
            <Input
              id="wallet-opening-balance"
              type="text"
              inputMode="decimal"
              placeholder="0.00"
              className="tabular-nums"
              disabled={isSubmitting}
              {...register("openingBalance")}
            />
            <p className="text-xs text-muted-foreground">
              ยอดตั้งต้นใช้คำนวณยอดคงเหลือเริ่มต้นและจะไม่ถูกนับเป็นรายรับ
            </p>
            {errors.openingBalance && (
              <p className="text-xs text-destructive">
                {errors.openingBalance.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label>ไอคอน</Label>
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
              {WALLET_ICON_OPTIONS.map((item) => {
                const isSelected = selectedIcon === item.value;
                return (
                  <button
                    key={item.value}
                    type="button"
                    disabled={isSubmitting}
                    onClick={() =>
                      setValue("icon", item.value, { shouldValidate: true })
                    }
                    title={item.label}
                    aria-label={item.label}
                    aria-pressed={isSelected}
                    className={cn(
                      "flex h-10 items-center justify-center rounded-lg border transition-colors",
                      isSelected
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border bg-background text-muted-foreground hover:bg-muted"
                    )}
                  >
                    <FinanceIcon name={item.value} className="size-4" />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <Label>สีประจำกระเป๋าเงิน</Label>
            <div className="flex flex-wrap gap-2">
              {FINANCE_COLOR_PALETTE.map((item) => {
                const isSelected =
                  selectedColor.toLowerCase() === item.value.toLowerCase();
                return (
                  <button
                    key={item.value}
                    type="button"
                    disabled={isSubmitting}
                    onClick={() =>
                      setValue("color", item.value, { shouldValidate: true })
                    }
                    title={item.label}
                    aria-label={item.label}
                    aria-pressed={isSelected}
                    className={cn(
                      "size-7 rounded-full border-2 transition-transform",
                      isSelected
                        ? "scale-110 border-foreground ring-2 ring-primary/30"
                        : "border-transparent hover:scale-105"
                    )}
                    style={{ backgroundColor: item.value }}
                  />
                );
              })}
            </div>
          </div>

          <div className="flex items-center space-x-2 pt-1">
            <Checkbox
              id="wallet-default"
              checked={isDefault}
              disabled={isSubmitting}
              onCheckedChange={(checked) =>
                setValue("isDefault", checked === true, {
                  shouldValidate: true,
                })
              }
            />
            <Label
              htmlFor="wallet-default"
              className="cursor-pointer text-sm font-normal"
            >
              ตั้งเป็นกระเป๋าเงินหลักสำหรับการบันทึกรายการใหม่
            </Label>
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
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="mr-2 size-4 animate-spin" />}
              {isEditing ? "บันทึกการแก้ไข" : "สร้างกระเป๋าเงิน"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
