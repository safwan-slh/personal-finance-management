"use client";

import { Calendar, RefreshCw, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type {
  DashboardDatePreset,
  DashboardFilterState,
} from "@/features/dashboard/types";
import type { DashboardWalletSummaryItem } from "@/server/services/dashboard.service";

interface DashboardDateFilterProps {
  filter: DashboardFilterState;
  wallets: DashboardWalletSummaryItem[];
  isLoading: boolean;
  onPresetChange: (preset: DashboardDatePreset) => void;
  onCustomDateChange: (field: "startDate" | "endDate", value: string) => void;
  onWalletChange: (walletId: string) => void;
  onRefresh: () => void;
}

const PRESET_OPTIONS: ReadonlyArray<{
  value: DashboardDatePreset;
  label: string;
}> = [
  { value: "this_month", label: "เดือนนี้" },
  { value: "last_month", label: "เดือนที่แล้ว" },
  { value: "last_3_months", label: "3 เดือนล่าสุด" },
  { value: "this_year", label: "ปีนี้" },
  { value: "custom", label: "กำหนดเอง" },
];

export function DashboardDateFilter({
  filter,
  wallets,
  isLoading,
  onPresetChange,
  onCustomDateChange,
  onWalletChange,
  onRefresh,
}: DashboardDateFilterProps) {
  return (
    <section
      aria-label="ตัวกรองช่วงเวลาและกระเป๋าเงิน"
      className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4"
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="ช่วงเวลาที่กำหนดไว้">
          <span className="mr-1 inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <Calendar className="size-3.5" aria-hidden="true" />
            ช่วงเวลา
          </span>
          {PRESET_OPTIONS.map((option) => {
            const isActive = filter.preset === option.value;
            return (
              <Button
                key={option.value}
                type="button"
                variant={isActive ? "default" : "outline"}
                size="sm"
                onClick={() => onPresetChange(option.value)}
                disabled={isLoading}
                aria-pressed={isActive}
                className="h-8 text-xs"
              >
                {option.label}
              </Button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2">
            <Wallet
              className="size-4 shrink-0 text-muted-foreground"
              aria-hidden="true"
            />
            <Select
              value={filter.walletId || "ALL"}
              onValueChange={(value) =>
                onWalletChange(value === "ALL" ? "" : value)
              }
              disabled={isLoading}
            >
              <SelectTrigger
                aria-label="กรองตามกระเป๋าเงิน"
                className="h-8 w-[190px] text-xs"
              >
                <SelectValue placeholder="ทุกกระเป๋าเงิน" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">ทุกกระเป๋าเงิน</SelectItem>
                {wallets.map((wallet) => (
                  <SelectItem key={wallet.id} value={wallet.id}>
                    {wallet.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onRefresh}
            disabled={isLoading}
            aria-label="รีเฟรชข้อมูลแดชบอร์ด"
            className="h-8"
          >
            <RefreshCw
              className={`size-3.5 ${isLoading ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            <span className="ml-1.5 hidden sm:inline">รีเฟรช</span>
          </Button>
        </div>
      </div>

      {filter.preset === "custom" ? (
        <div className="grid gap-3 border-t border-border pt-3 sm:grid-cols-2 lg:max-w-lg">
          <div className="space-y-1">
            <Label htmlFor="dashboard-start-date" className="text-xs">
              ตั้งแต่วันที่
            </Label>
            <Input
              id="dashboard-start-date"
              type="date"
              value={filter.startDate}
              max={filter.endDate || undefined}
              onChange={(e) => onCustomDateChange("startDate", e.target.value)}
              disabled={isLoading}
              className="h-8 text-xs tabular-nums"
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="dashboard-end-date" className="text-xs">
              ถึงวันที่
            </Label>
            <Input
              id="dashboard-end-date"
              type="date"
              value={filter.endDate}
              min={filter.startDate || undefined}
              onChange={(e) => onCustomDateChange("endDate", e.target.value)}
              disabled={isLoading}
              className="h-8 text-xs tabular-nums"
            />
          </div>
        </div>
      ) : null}
    </section>
  );
}
