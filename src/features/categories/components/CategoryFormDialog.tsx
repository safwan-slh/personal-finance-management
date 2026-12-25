"use client";

import * as React from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { CategoryType } from "@prisma/client";
import { Loader2 } from "lucide-react";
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
import { CATEGORY_TYPE_LABELS } from "@/constants/finance";
import {
  createCategoryApi,
  updateCategoryApi,
} from "@/features/categories/api";
import { CategoryColorPicker } from "@/features/categories/components/CategoryColorPicker";
import { CategoryIconPicker } from "@/features/categories/components/CategoryIconPicker";
import { categoryTypeSchema } from "@/lib/validations/category";
import { hexColorSchema, iconNameSchema } from "@/lib/validations/wallet";
import type { CategoryDto } from "@/server/services/category.service";

const categoryFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "กรุณากรอกชื่อหมวดหมู่")
    .max(100, "ชื่อหมวดหมู่ต้องไม่เกิน 100 ตัวอักษร"),
  type: categoryTypeSchema,
  icon: iconNameSchema,
  color: hexColorSchema,
});

type CategoryFormValues = z.infer<typeof categoryFormSchema>;

export interface CategoryFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultType?: CategoryType;
  category?: CategoryDto | null;
  onSaved: (category: CategoryDto) => void;
}

export function CategoryFormDialog({
  open,
  onOpenChange,
  defaultType = "EXPENSE",
  category,
  onSaved,
}: CategoryFormDialogProps) {
  const isEditing = Boolean(category);

  const defaultValues: CategoryFormValues = React.useMemo(
    () =>
      category
        ? {
            name: category.name,
            type: category.type,
            icon: category.icon || "tag",
            color:
              category.color ||
              (category.type === "INCOME" ? "#16A34A" : "#DC2626"),
          }
        : {
            name: "",
            type: defaultType,
            icon: defaultType === "INCOME" ? "briefcase" : "utensils",
            color: defaultType === "INCOME" ? "#16A34A" : "#DC2626",
          },
    [category, defaultType]
  );

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues,
  });

  React.useEffect(() => {
    if (open) {
      reset(defaultValues);
    }
  }, [open, defaultValues, reset]);

  const selectedName = useWatch({ control, name: "name" });
  const selectedType = useWatch({ control, name: "type" });
  const selectedIcon = useWatch({ control, name: "icon" });
  const selectedColor = useWatch({ control, name: "color" });

  async function onSubmit(values: CategoryFormValues) {
    try {
      const saved = category
        ? await updateCategoryApi(category.id, {
            name: values.name,
            type: values.type,
            icon: values.icon,
            color: values.color,
          })
        : await createCategoryApi({
            name: values.name,
            type: values.type,
            icon: values.icon,
            color: values.color,
          });

      toast.success(
        isEditing ? "แก้ไขหมวดหมู่เรียบร้อยแล้ว" : "สร้างหมวดหมู่เรียบร้อยแล้ว"
      );
      onSaved(saved);
      onOpenChange(false);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "ไม่สามารถบันทึกหมวดหมู่ได้"
      );
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "แก้ไขหมวดหมู่" : "เพิ่มหมวดหมู่ใหม่"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "ปรับปรุงชื่อ ไอคอน หรือสีของหมวดหมู่ส่วนตัวของคุณ"
              : "สร้างหมวดหมู่รายรับหรือรายจ่ายเพิ่มเติมสำหรับจัดกลุ่มรายการธุรกรรม"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="flex items-center gap-3 rounded-lg border border-border bg-muted/40 p-3">
            <div
              className="flex size-10 shrink-0 items-center justify-center rounded-lg text-white shadow-xs"
              style={{ backgroundColor: selectedColor }}
            >
              <FinanceIcon name={selectedIcon} className="size-5" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-foreground">
                {selectedName.trim() || "ตัวอย่างชื่อหมวดหมู่"}
              </p>
              <p className="text-xs text-muted-foreground">
                ประเภท{CATEGORY_TYPE_LABELS[selectedType]}
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="category-name">ชื่อหมวดหมู่</Label>
              <Input
                id="category-name"
                placeholder="เช่น กาแฟ, ค่าทางด่วน, ฟรีแลนซ์"
                disabled={isSubmitting}
                {...register("name")}
              />
              {errors.name && (
                <p className="text-xs text-destructive">{errors.name.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="category-type">ประเภทหมวดหมู่</Label>
              <Select
                value={selectedType}
                onValueChange={(value) => {
                  const nextType = value as CategoryType;
                  setValue("type", nextType, { shouldValidate: true });
                  if (!isEditing) {
                    setValue(
                      "color",
                      nextType === "INCOME" ? "#16A34A" : "#DC2626",
                      { shouldValidate: true }
                    );
                  }
                }}
                disabled={isSubmitting}
              >
                <SelectTrigger id="category-type" className="w-full">
                  <SelectValue placeholder="เลือกประเภท" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="EXPENSE">รายจ่าย</SelectItem>
                  <SelectItem value="INCOME">รายรับ</SelectItem>
                </SelectContent>
              </Select>
              {errors.type && (
                <p className="text-xs text-destructive">{errors.type.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label>ไอคอนหมวดหมู่</Label>
            <CategoryIconPicker
              value={selectedIcon}
              onChange={(icon) =>
                setValue("icon", icon, { shouldValidate: true })
              }
              disabled={isSubmitting}
            />
            {errors.icon && (
              <p className="text-xs text-destructive">{errors.icon.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label>สีประจำหมวดหมู่</Label>
            <CategoryColorPicker
              value={selectedColor}
              onChange={(color) =>
                setValue("color", color, { shouldValidate: true })
              }
              disabled={isSubmitting}
            />
            {errors.color && (
              <p className="text-xs text-destructive">{errors.color.message}</p>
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
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="mr-2 size-4 animate-spin" />}
              {isEditing ? "บันทึกการแก้ไข" : "สร้างหมวดหมู่"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
