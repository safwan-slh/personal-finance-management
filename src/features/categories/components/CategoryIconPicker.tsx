"use client";

import { FinanceIcon } from "@/components/shared/finance-icon";
import { CATEGORY_ICON_OPTIONS } from "@/constants/finance";
import { cn } from "@/lib/utils";

export interface CategoryIconPickerProps {
  value: string;
  onChange: (icon: string) => void;
  disabled?: boolean;
}

export function CategoryIconPicker({
  value,
  onChange,
  disabled = false,
}: CategoryIconPickerProps) {
  return (
    <div
      className="grid max-h-44 grid-cols-6 gap-2 overflow-y-auto rounded-lg border border-border p-2 sm:grid-cols-9"
      role="radiogroup"
      aria-label="เลือกไอคอนหมวดหมู่"
    >
      {CATEGORY_ICON_OPTIONS.map((item) => {
        const isSelected = value === item.value;
        return (
          <button
            key={item.value}
            type="button"
            role="radio"
            aria-checked={isSelected}
            aria-label={item.label}
            title={item.label}
            disabled={disabled}
            onClick={() => onChange(item.value)}
            className={cn(
              "flex h-9 items-center justify-center rounded-md border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              isSelected
                ? "border-primary bg-primary/10 text-primary"
                : "border-transparent bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <FinanceIcon name={item.value} className="size-4" />
          </button>
        );
      })}
    </div>
  );
}
