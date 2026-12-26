"use client";

import * as React from "react";
import { RotateCcw, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { CategoryDto } from "@/server/services/category.service";
import type { WalletDto } from "@/server/services/wallet.service";

export type TransactionTypeFilter = "ALL" | "INCOME" | "EXPENSE";
export type TransactionSortOption =
  | "transactionDate:desc"
  | "transactionDate:asc"
  | "amount:desc"
  | "amount:asc";

export interface TransactionFilterState {
  search: string;
  type: TransactionTypeFilter;
  walletId: string;
  categoryId: string;
  startDate: string;
  endDate: string;
  sort: TransactionSortOption;
}

export const DEFAULT_TRANSACTION_FILTERS: TransactionFilterState = {
  search: "",
  type: "ALL",
  walletId: "ALL",
  categoryId: "ALL",
  startDate: "",
  endDate: "",
  sort: "transactionDate:desc",
};

export interface TransactionFiltersBarProps {
  filters: TransactionFilterState;
  wallets: WalletDto[];
  categories: CategoryDto[];
  onChange: (next: TransactionFilterState) => void;
  onReset: () => void;
}

export function TransactionFiltersBar({
  filters,
  wallets,
  categories,
  onChange,
  onReset,
}: TransactionFiltersBarProps) {
  const filteredCategories = React.useMemo(() => {
    if (filters.type === "ALL") return categories;
    return categories.filter((c) => c.type === filters.type);
  }, [categories, filters.type]);

  const hasActiveFilters =
    filters.search !== "" ||
    filters.type !== "ALL" ||
    filters.walletId !== "ALL" ||
    filters.categoryId !== "ALL" ||
    filters.startDate !== "" ||
    filters.endDate !== "" ||
    filters.sort !== "transactionDate:desc";

  return (
    <div className="space-y-3 rounded-xl border border-border bg-card p-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative sm:col-span-2 lg:col-span-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            placeholder="ค้นหาคำอธิบาย, หมายเหตุ, หมวดหมู่..."
            value={filters.search}
            onChange={(e) =>
              onChange({ ...filters, search: e.target.value })
            }
            className="pl-9"
            aria-label="ค้นหารายการธุรกรรม"
          />
        </div>

        <Select
          value={filters.type}
          onValueChange={(value) => {
            const nextType = value as TransactionTypeFilter;
            const currentCat = categories.find(
              (c) => c.id === filters.categoryId
            );
            const nextCategoryId =
              nextType !== "ALL" && currentCat && currentCat.type !== nextType
                ? "ALL"
                : filters.categoryId;
            onChange({
              ...filters,
              type: nextType,
              categoryId: nextCategoryId,
            });
          }}
        >
          <SelectTrigger className="w-full" aria-label="กรองตามประเภท">
            <SelectValue placeholder="ประเภททั้งหมด" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">ประเภททั้งหมด</SelectItem>
            <SelectItem value="INCOME">รายรับ</SelectItem>
            <SelectItem value="EXPENSE">รายจ่าย</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={filters.walletId}
          onValueChange={(value) => onChange({ ...filters, walletId: value })}
        >
          <SelectTrigger className="w-full" aria-label="กรองตามกระเป๋าเงิน">
            <SelectValue placeholder="ทุกกระเป๋าเงิน" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">ทุกกระเป๋าเงิน</SelectItem>
            {wallets.map((wallet) => (
              <SelectItem key={wallet.id} value={wallet.id}>
                {wallet.name} ({wallet.currency})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={filters.categoryId}
          onValueChange={(value) => onChange({ ...filters, categoryId: value })}
        >
          <SelectTrigger className="w-full" aria-label="กรองตามหมวดหมู่">
            <SelectValue placeholder="ทุกหมวดหมู่" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">ทุกหมวดหมู่</SelectItem>
            {filteredCategories.map((category) => (
              <SelectItem key={category.id} value={category.id}>
                {category.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="grid flex-1 gap-3 sm:grid-cols-3">
          <div className="flex items-center gap-2">
            <span className="shrink-0 text-xs text-muted-foreground">
              ตั้งแต่
            </span>
            <Input
              type="date"
              value={filters.startDate}
              onChange={(e) =>
                onChange({ ...filters, startDate: e.target.value })
              }
              className="tabular-nums"
              aria-label="วันที่เริ่มต้น"
            />
          </div>

          <div className="flex items-center gap-2">
            <span className="shrink-0 text-xs text-muted-foreground">ถึง</span>
            <Input
              type="date"
              value={filters.endDate}
              min={filters.startDate || undefined}
              onChange={(e) =>
                onChange({ ...filters, endDate: e.target.value })
              }
              className="tabular-nums"
              aria-label="วันที่สิ้นสุด"
            />
          </div>

          <Select
            value={filters.sort}
            onValueChange={(value) =>
              onChange({ ...filters, sort: value as TransactionSortOption })
            }
          >
            <SelectTrigger className="w-full" aria-label="เรียงลำดับ">
              <SelectValue placeholder="เรียงลำดับ" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="transactionDate:desc">วันที่ล่าสุด</SelectItem>
              <SelectItem value="transactionDate:asc">วันที่เก่าสุด</SelectItem>
              <SelectItem value="amount:desc">จำนวนเงินมาก → น้อย</SelectItem>
              <SelectItem value="amount:asc">จำนวนเงินน้อย → มาก</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {hasActiveFilters && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onReset}
            className="shrink-0 text-muted-foreground hover:text-foreground"
          >
            <RotateCcw className="mr-1.5 size-3.5" />
            ล้างตัวกรอง
          </Button>
        )}
      </div>
    </div>
  );
}
