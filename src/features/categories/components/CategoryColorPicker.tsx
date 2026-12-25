"use client";

import { Check } from "lucide-react";
import { FINANCE_COLOR_PALETTE } from "@/constants/finance";
import { cn } from "@/lib/utils";

export interface CategoryColorPickerProps {
  value: string;
  onChange: (color: string) => void;
  disabled?: boolean;
}

export function CategoryColorPicker({
  value,
  onChange,
  disabled = false,
}: CategoryColorPickerProps) {
  return (
    <div
      className="flex flex-wrap gap-2"
      role="radiogroup"
      aria-label="เลือกสีประจำหมวดหมู่"
    >
      {FINANCE_COLOR_PALETTE.map((item) => {
        const isSelected = value.toLowerCase() === item.value.toLowerCase();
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
              "flex size-8 items-center justify-center rounded-full border-2 text-white transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              isSelected
                ? "scale-110 border-foreground ring-2 ring-primary/30"
                : "border-transparent hover:scale-105"
            )}
            style={{ backgroundColor: item.value }}
          >
            {isSelected && <Check className="size-4" aria-hidden="true" />}
          </button>
        );
      })}
    </div>
  );
}
