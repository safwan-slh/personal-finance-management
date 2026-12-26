"use client";

import * as React from "react";
import { ArrowLeftRight, ArrowRight, RotateCcw, Search, Trash2 } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { FinanceIcon } from "@/components/shared/finance-icon";
import { TableSkeleton } from "@/components/shared/loading-skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { WalletBalanceDisplay } from "@/features/wallets/components/WalletBalanceDisplay";
import type { PaginationMeta } from "@/lib/api-response";
import type { TransferDto } from "@/server/services/transfer.service";
import type { WalletDto } from "@/server/services/wallet.service";

function formatThaiDate(iso: string): string {
  return new Intl.DateTimeFormat("th-TH", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(iso));
}

export interface TransferFilterState {
  search: string;
  walletId: string;
  startDate: string;
  endDate: string;
}

export const DEFAULT_TRANSFER_FILTERS: TransferFilterState = {
  search: "",
  walletId: "ALL",
  startDate: "",
  endDate: "",
};

export interface TransferHistorySectionProps {
  transfers: TransferDto[];
  wallets: WalletDto[];
  filters: TransferFilterState;
  meta: PaginationMeta | null;
  isLoading: boolean;
  errorMessage: string | null;
  page: number;
  onFiltersChange: (next: TransferFilterState) => void;
  onResetFilters: () => void;
  onPageChange: (page: number) => void;
  onRetry: () => void;
  onTransferClick: () => void;
  onDeleteClick: (transfer: TransferDto) => void;
}

export function TransferHistorySection({
  transfers,
  wallets,
  filters,
  meta,
  isLoading,
  errorMessage,
  page,
  onFiltersChange,
  onResetFilters,
  onPageChange,
  onRetry,
  onTransferClick,
  onDeleteClick,
}: TransferHistorySectionProps) {
  const hasActiveFilters =
    filters.search !== "" ||
    filters.walletId !== "ALL" ||
    filters.startDate !== "" ||
    filters.endDate !== "";

  return (
    <div className="space-y-4">
      {/* Filter Bar */}
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            placeholder="ค้นหาคำอธิบายหรือชื่อกระเป๋าเงิน..."
            value={filters.search}
            onChange={(e) =>
              onFiltersChange({ ...filters, search: e.target.value })
            }
            className="pl-9"
            aria-label="ค้นหารายการโอนเงิน"
          />
        </div>

        <Select
          value={filters.walletId}
          onValueChange={(value) =>
            onFiltersChange({ ...filters, walletId: value })
          }
        >
          <SelectTrigger className="w-full lg:w-52" aria-label="กรองตามกระเป๋าเงิน">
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

        <div className="grid grid-cols-2 gap-2 lg:w-80">
          <Input
            type="date"
            value={filters.startDate}
            onChange={(e) =>
              onFiltersChange({ ...filters, startDate: e.target.value })
            }
            className="tabular-nums"
            aria-label="วันที่เริ่มต้น"
          />
          <Input
            type="date"
            value={filters.endDate}
            min={filters.startDate || undefined}
            onChange={(e) =>
              onFiltersChange({ ...filters, endDate: e.target.value })
            }
            className="tabular-nums"
            aria-label="วันที่สิ้นสุด"
          />
        </div>

        {hasActiveFilters && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onResetFilters}
            className="shrink-0 text-muted-foreground hover:text-foreground"
          >
            <RotateCcw className="mr-1.5 size-3.5" />
            ล้างตัวกรอง
          </Button>
        )}
      </div>

      {isLoading ? (
        <Card>
          <CardContent className="pt-6">
            <TableSkeleton rows={5} columns={5} />
          </CardContent>
        </Card>
      ) : errorMessage ? (
        <ErrorState message={errorMessage} onRetry={onRetry} />
      ) : transfers.length === 0 ? (
        <EmptyState
          icon={ArrowLeftRight}
          title={
            hasActiveFilters
              ? "ไม่พบรายการโอนเงินที่ตรงกับตัวกรอง"
              : "ยังไม่มีประวัติการโอนเงิน"
          }
          description={
            hasActiveFilters
              ? "ลองปรับเงื่อนไขการค้นหาหรือล้างตัวกรอง"
              : "โอนเงินระหว่างกระเป๋าเงินของคุณได้ทุกเมื่อโดยไม่กระทบยอดรายรับ-รายจ่าย"
          }
          actionLabel={!hasActiveFilters ? "โอนเงินครั้งแรก" : undefined}
          onAction={!hasActiveFilters ? onTransferClick : undefined}
        />
      ) : (
        <>
          {/* Desktop Table */}
          <Card className="hidden md:block">
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>วันที่</TableHead>
                      <TableHead>ต้นทาง → ปลายทาง</TableHead>
                      <TableHead>คำอธิบาย</TableHead>
                      <TableHead className="text-right">จำนวนเงิน</TableHead>
                      <TableHead className="w-16 text-right">จัดการ</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {transfers.map((tr) => (
                      <TableRow key={tr.id}>
                        <TableCell className="whitespace-nowrap text-muted-foreground tabular-nums">
                          {formatThaiDate(tr.transferDate)}
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge variant="secondary" className="gap-1.5 font-normal">
                              <FinanceIcon
                                name={tr.fromWallet.icon}
                                className="size-3"
                              />
                              {tr.fromWallet.name}
                            </Badge>
                            <ArrowRight
                              className="size-3.5 text-blue-600 dark:text-blue-400"
                              aria-label="โอนไปยัง"
                            />
                            <Badge variant="secondary" className="gap-1.5 font-normal">
                              <FinanceIcon
                                name={tr.toWallet.icon}
                                className="size-3"
                              />
                              {tr.toWallet.name}
                            </Badge>
                          </div>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {tr.description || "โอนเงินระหว่างกระเป๋าเงิน"}
                        </TableCell>
                        <TableCell className="text-right whitespace-nowrap">
                          <WalletBalanceDisplay
                            amount={tr.amount}
                            currency={tr.currency}
                            size="sm"
                            tone="transfer"
                          />
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="size-8 text-muted-foreground hover:text-destructive"
                            onClick={() => onDeleteClick(tr)}
                            aria-label="ยกเลิกรายการโอนเงิน"
                          >
                            <Trash2 className="size-3.5" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          {/* Mobile Card List */}
          <div className="space-y-3 md:hidden">
            {transfers.map((tr) => (
              <Card key={tr.id}>
                <CardContent className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <div
                        className="flex size-8 shrink-0 items-center justify-center rounded-md bg-blue-500/10 text-blue-600 dark:text-blue-400"
                        aria-hidden="true"
                      >
                        <ArrowLeftRight className="size-4" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">
                          {tr.description || "โอนเงินระหว่างกระเป๋าเงิน"}
                        </p>
                        <p className="text-xs text-muted-foreground tabular-nums">
                          {formatThaiDate(tr.transferDate)}
                        </p>
                      </div>
                    </div>
                    <WalletBalanceDisplay
                      amount={tr.amount}
                      currency={tr.currency}
                      size="sm"
                      tone="transfer"
                    />
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-border pt-2.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge variant="secondary" className="text-xs font-normal">
                        {tr.fromWallet.name}
                      </Badge>
                      <ArrowRight className="size-3 text-blue-600 dark:text-blue-400" />
                      <Badge variant="secondary" className="text-xs font-normal">
                        {tr.toWallet.name}
                      </Badge>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-7 px-2 text-xs text-muted-foreground hover:text-destructive"
                      onClick={() => onDeleteClick(tr)}
                    >
                      <Trash2 className="mr-1 size-3" />
                      ยกเลิก
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {meta && meta.totalPages > 1 && (
            <div className="flex flex-col gap-2 pt-1 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
              <span className="tabular-nums">
                หน้า {meta.page} จาก {meta.totalPages} (ทั้งหมด {meta.total}{" "}
                รายการ)
              </span>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => onPageChange(Math.max(1, page - 1))}
                >
                  ก่อนหน้า
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={page >= meta.totalPages}
                  onClick={() => onPageChange(page + 1)}
                >
                  ถัดไป
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
