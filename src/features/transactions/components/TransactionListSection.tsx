"use client";

import * as React from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Pencil,
  ReceiptText,
  Trash2,
} from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { FinanceIcon } from "@/components/shared/finance-icon";
import { TableSkeleton } from "@/components/shared/loading-skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
import type { TransactionDto } from "@/server/services/transaction.service";

function formatThaiDate(iso: string): string {
  return new Intl.DateTimeFormat("th-TH", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(iso));
}

export interface TransactionListSectionProps {
  transactions: TransactionDto[];
  meta: PaginationMeta | null;
  isLoading: boolean;
  errorMessage: string | null;
  page: number;
  hasActiveFilters: boolean;
  onPageChange: (page: number) => void;
  onRetry: () => void;
  onAddClick: () => void;
  onEditClick: (transaction: TransactionDto) => void;
  onDeleteClick: (transaction: TransactionDto) => void;
}

export function TransactionListSection({
  transactions,
  meta,
  isLoading,
  errorMessage,
  page,
  hasActiveFilters,
  onPageChange,
  onRetry,
  onAddClick,
  onEditClick,
  onDeleteClick,
}: TransactionListSectionProps) {
  if (isLoading) {
    return (
      <Card>
        <CardContent className="pt-6">
          <TableSkeleton rows={6} columns={5} />
        </CardContent>
      </Card>
    );
  }

  if (errorMessage) {
    return <ErrorState message={errorMessage} onRetry={onRetry} />;
  }

  if (transactions.length === 0) {
    return (
      <EmptyState
        icon={ReceiptText}
        title={
          hasActiveFilters
            ? "ไม่พบรายการที่ตรงกับตัวกรอง"
            : "ยังไม่มีรายการรายรับหรือรายจ่าย"
        }
        description={
          hasActiveFilters
            ? "ลองปรับเงื่อนไขการค้นหาหรือล้างตัวกรองเพื่อดูรายการทั้งหมด"
            : "เริ่มต้นบันทึกรายรับและรายจ่ายแรกของคุณเพื่อติดตามยอดคงเหลืออย่างแม่นยำ"
        }
        actionLabel={!hasActiveFilters ? "บันทึกรายการแรก" : undefined}
        onAction={!hasActiveFilters ? onAddClick : undefined}
      />
    );
  }

  return (
    <div className="space-y-4">
      {/* Desktop Table */}
      <Card className="hidden md:block">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>วันที่</TableHead>
                  <TableHead>รายการ</TableHead>
                  <TableHead>หมวดหมู่</TableHead>
                  <TableHead>กระเป๋าเงิน</TableHead>
                  <TableHead className="text-right">จำนวนเงิน</TableHead>
                  <TableHead className="w-24 text-right">จัดการ</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {transactions.map((tx) => {
                  const isIncome = tx.type === "INCOME";
                  return (
                    <TableRow key={tx.id}>
                      <TableCell className="whitespace-nowrap text-muted-foreground tabular-nums">
                        {formatThaiDate(tx.transactionDate)}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-start gap-2.5">
                          <div
                            className={
                              isIncome
                                ? "mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                                : "mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-md bg-destructive/10 text-destructive"
                            }
                            aria-hidden="true"
                          >
                            {isIncome ? (
                              <ArrowDownLeft className="size-4" />
                            ) : (
                              <ArrowUpRight className="size-4" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-medium text-foreground">
                              {tx.description || (isIncome ? "รายรับ" : "รายจ่าย")}
                            </p>
                            {tx.note && (
                              <p className="truncate text-xs text-muted-foreground">
                                {tx.note}
                              </p>
                            )}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        {tx.category ? (
                          <Badge variant="outline" className="gap-1.5">
                            <FinanceIcon
                              name={tx.category.icon}
                              className="size-3"
                            />
                            {tx.category.name}
                          </Badge>
                        ) : (
                          <span className="text-xs text-muted-foreground">
                            ไม่ระบุหมวดหมู่
                          </span>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="gap-1.5 font-normal">
                          <FinanceIcon
                            name={tx.wallet.icon}
                            className="size-3"
                          />
                          {tx.wallet.name}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right whitespace-nowrap">
                        <WalletBalanceDisplay
                          amount={isIncome ? tx.amount : `-${tx.amount}`}
                          currency={tx.wallet.currency}
                          size="sm"
                          tone={isIncome ? "income" : "expense"}
                          showSign
                        />
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="size-8"
                            onClick={() => onEditClick(tx)}
                            aria-label="แก้ไขรายการ"
                          >
                            <Pencil className="size-3.5" />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="size-8 text-muted-foreground hover:text-destructive"
                            onClick={() => onDeleteClick(tx)}
                            aria-label="ลบรายการ"
                          >
                            <Trash2 className="size-3.5" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Mobile Card List */}
      <div className="space-y-3 md:hidden">
        {transactions.map((tx) => {
          const isIncome = tx.type === "INCOME";
          return (
            <Card key={tx.id}>
              <CardContent className="space-y-3 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-2.5">
                    <div
                      className={
                        isIncome
                          ? "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                          : "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md bg-destructive/10 text-destructive"
                      }
                      aria-hidden="true"
                    >
                      {isIncome ? (
                        <ArrowDownLeft className="size-4" />
                      ) : (
                        <ArrowUpRight className="size-4" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-medium text-foreground">
                        {tx.description || (isIncome ? "รายรับ" : "รายจ่าย")}
                      </p>
                      <p className="text-xs text-muted-foreground tabular-nums">
                        {formatThaiDate(tx.transactionDate)} •{" "}
                        {isIncome ? "รายรับ" : "รายจ่าย"}
                      </p>
                    </div>
                  </div>
                  <WalletBalanceDisplay
                    amount={isIncome ? tx.amount : `-${tx.amount}`}
                    currency={tx.wallet.currency}
                    size="sm"
                    tone={isIncome ? "income" : "expense"}
                    showSign
                  />
                </div>

                {tx.note && (
                  <p className="text-xs text-muted-foreground">{tx.note}</p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-2.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge variant="secondary" className="gap-1 text-xs font-normal">
                      <FinanceIcon name={tx.wallet.icon} className="size-3" />
                      {tx.wallet.name}
                    </Badge>
                    {tx.category && (
                      <Badge variant="outline" className="gap-1 text-xs">
                        <FinanceIcon
                          name={tx.category.icon}
                          className="size-3"
                        />
                        {tx.category.name}
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-7 px-2 text-xs"
                      onClick={() => onEditClick(tx)}
                    >
                      <Pencil className="mr-1 size-3" />
                      แก้ไข
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-7 px-2 text-xs text-muted-foreground hover:text-destructive"
                      onClick={() => onDeleteClick(tx)}
                    >
                      <Trash2 className="mr-1 size-3" />
                      ลบ
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Pagination */}
      {meta && meta.totalPages > 1 && (
        <div className="flex flex-col gap-2 pt-1 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <span className="tabular-nums">
            หน้า {meta.page} จาก {meta.totalPages} (ทั้งหมด {meta.total} รายการ)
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
    </div>
  );
}
