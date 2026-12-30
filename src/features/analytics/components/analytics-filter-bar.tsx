"use client";

import { Calendar, Download, Filter, Loader2, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type {
  AnalyticsPeriod,
  AnalyticsReportType,
} from "@/lib/validations/analytics";
import type {
  AnalyticsFilterCategoryOption,
  AnalyticsFilterWalletOption,
} from "@/features/analytics/types";

export type AnalyticsDatePreset =
  | "THIS_MONTH"
  | "LAST_MONTH"
  | "LAST_3_MONTHS"
  | "LAST_6_MONTHS"
  | "THIS_YEAR"
  | "CUSTOM";

export interface AnalyticsFilterState {
  preset: AnalyticsDatePreset;
  startDate: string;
  endDate: string;
  period: AnalyticsPeriod;
  walletId: string;
  categoryId: string;
}

interface AnalyticsFilterBarProps {
  filters: AnalyticsFilterState;
  wallets: AnalyticsFilterWalletOption[];
  categories: AnalyticsFilterCategoryOption[];
  isLoading: boolean;
  isExporting: boolean;
  onPresetChange: (preset: AnalyticsDatePreset) => void;
  onDateChange: (field: "startDate" | "endDate", value: string) => void;
  onPeriodChange: (period: AnalyticsPeriod) => void;
  onWalletChange: (walletId: string) => void;
  onCategoryChange: (categoryId: string) => void;
  onReset: () => void;
  onExport: (reportType: AnalyticsReportType) => void;
}

const PRESET_OPTIONS: Array<{ value: AnalyticsDatePreset; label: string }> = [
  { value: "THIS_MONTH", label: "เดือนนี้" },
  { value: "LAST_MONTH", label: "เดือนที่แล้ว" },
  { value: "LAST_3_MONTHS", label: "3 เดือนล่าสุด" },
  { value: "LAST_6_MONTHS", label: "6 เดือนล่าสุด" },
  { value: "THIS_YEAR", label: "ปีนี้" },
  { value: "CUSTOM", label: "กำหนดเอง" },
];

const PERIOD_OPTIONS: Array<{ value: AnalyticsPeriod; label: string }> = [
  { value: "DAILY", label: "รายวัน" },
  { value: "MONTHLY", label: "รายเดือน" },
  { value: "YEARLY", label: "รายปี" },
];

export function AnalyticsFilterBar({
  filters,
  wallets,
  categories,
  isLoading,
  isExporting,
  onPresetChange,
  onDateChange,
  onPeriodChange,
  onWalletChange,
  onCategoryChange,
  onReset,
  onExport,
}: AnalyticsFilterBarProps) {
  const hasCustomFilters =
    filters.preset !== "THIS_MONTH" ||
    filters.walletId !== "ALL" ||
    filters.categoryId !== "ALL";

  return (
    <div className="space-y-3 rounded-xl border border-border bg-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {PRESET_OPTIONS.map((option) => {
            const active = filters.preset === option.value;
            return (
              <Button
                key={option.value}
                type="button"
                size="sm"
                variant={active ? "default" : "outline"}
                onClick={() => onPresetChange(option.value)}
                disabled={isLoading}
                className="h-8 text-xs"
              >
                {option.label}
              </Button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          {hasCustomFilters ? (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={onReset}
              disabled={isLoading}
              className="h-8 gap-1.5 text-xs text-muted-foreground"
            >
              <RotateCcw className="size-3.5" />
              รีเซ็ตตัวกรอง
            </Button>
          ) : null}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={isExporting}
                className="h-8 gap-1.5 text-xs"
              >
                {isExporting ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <Download className="size-3.5" />
                )}
                ส่งออก CSV
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>เลือกรายงานที่ต้องการดาวน์โหลด</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => onExport("transactions")}>
                รายการธุรกรรมตามตัวกรอง (.csv)
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onExport("summary")}>
                สรุปรายรับ-รายจ่ายและกระแสเงินสด (.csv)
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onExport("categories")}>
                สรุปสัดส่วนตามหมวดหมู่ (.csv)
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
        <div className="space-y-1">
          <label
            htmlFor="analytics-start-date"
            className="flex items-center gap-1 text-xs font-medium text-muted-foreground"
          >
            <Calendar className="size-3" />
            วันที่เริ่มต้น
          </label>
          <Input
            id="analytics-start-date"
            type="date"
            value={filters.startDate}
            onChange={(e) => onDateChange("startDate", e.target.value)}
            disabled={isLoading}
            className="h-9 text-xs"
          />
        </div>

        <div className="space-y-1">
          <label
            htmlFor="analytics-end-date"
            className="flex items-center gap-1 text-xs font-medium text-muted-foreground"
          >
            <Calendar className="size-3" />
            วันที่สิ้นสุด
          </label>
          <Input
            id="analytics-end-date"
            type="date"
            value={filters.endDate}
            onChange={(e) => onDateChange("endDate", e.target.value)}
            disabled={isLoading}
            className="h-9 text-xs"
          />
        </div>

        <div className="space-y-1">
          <span className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
            <Filter className="size-3" />
            มุมมองกราฟ
          </span>
          <Select
            value={filters.period}
            onValueChange={(value) => onPeriodChange(value as AnalyticsPeriod)}
            disabled={isLoading}
          >
            <SelectTrigger className="h-9 text-xs" aria-label="มุมมองกราฟ">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PERIOD_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1">
          <span className="text-xs font-medium text-muted-foreground">
            กระเป๋าเงิน
          </span>
          <Select
            value={filters.walletId}
            onValueChange={onWalletChange}
            disabled={isLoading}
          >
            <SelectTrigger className="h-9 text-xs" aria-label="เลือกกระเป๋าเงิน">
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
        </div>

        <div className="space-y-1">
          <span className="text-xs font-medium text-muted-foreground">
            หมวดหมู่
          </span>
          <Select
            value={filters.categoryId}
            onValueChange={onCategoryChange}
            disabled={isLoading}
          >
            <SelectTrigger className="h-9 text-xs" aria-label="เลือกหมวดหมู่">
              <SelectValue placeholder="ทุกหมวดหมู่" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">ทุกหมวดหมู่</SelectItem>
              {categories.map((category) => (
                <SelectItem key={category.id} value={category.id}>
                  {category.name} ({category.type === "INCOME" ? "รายรับ" : "รายจ่าย"})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
}
