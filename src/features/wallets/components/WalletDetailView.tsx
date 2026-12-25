"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Archive,
  ArrowDownLeft,
  ArrowLeft,
  ArrowUpRight,
  Pencil,
  ReceiptText,
  RotateCcw,
  Star,
} from "lucide-react";
import { toast } from "sonner";
import { ConfirmationDialog } from "@/components/shared/confirmation-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { FinanceIcon } from "@/components/shared/finance-icon";
import {
  PageSkeleton,
  TableSkeleton,
} from "@/components/shared/loading-skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { WALLET_TYPE_MAP } from "@/constants/finance";
import {
  archiveWalletApi,
  fetchWalletDetail,
  fetchWalletTransactions,
  updateWalletApi,
} from "@/features/wallets/api";
import { WalletBalanceDisplay } from "@/features/wallets/components/WalletBalanceDisplay";
import { WalletFormDialog } from "@/features/wallets/components/WalletFormDialog";
import type { PaginationMeta } from "@/lib/api-response";
import type {
  WalletDetailDto,
  WalletTransactionItemDto,
} from "@/server/services/wallet.service";

export interface WalletDetailViewProps {
  walletId: string;
}

function formatThaiDate(iso: string): string {
  return new Intl.DateTimeFormat("th-TH", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(iso));
}

export function WalletDetailView({ walletId }: WalletDetailViewProps) {
  const router = useRouter();
  const [wallet, setWallet] = React.useState<WalletDetailDto | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  const [transactions, setTransactions] = React.useState<
    WalletTransactionItemDto[]
  >([]);
  const [meta, setMeta] = React.useState<PaginationMeta | null>(null);
  const [txLoading, setTxLoading] = React.useState(true);
  const [txTypeFilter, setTxTypeFilter] = React.useState<
    "ALL" | "INCOME" | "EXPENSE"
  >("ALL");
  const [page, setPage] = React.useState(1);

  const [editOpen, setEditOpen] = React.useState(false);
  const [archiveOpen, setArchiveOpen] = React.useState(false);
  const [isArchiving, setIsArchiving] = React.useState(false);

  const [detailReloadKey, setDetailReloadKey] = React.useState(0);

  const refreshDetail = React.useCallback(() => {
    setIsLoading(true);
    setErrorMessage(null);
    setDetailReloadKey((k) => k + 1);
  }, []);

  React.useEffect(() => {
    let cancelled = false;
    fetchWalletDetail(walletId)
      .then((data) => {
        if (!cancelled) {
          setWallet(data);
          setErrorMessage(null);
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : "ไม่สามารถโหลดข้อมูลกระเป๋าเงินได้"
          );
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [walletId, detailReloadKey]);

  React.useEffect(() => {
    if (errorMessage) return;
    let cancelled = false;
    fetchWalletTransactions(walletId, {
      page,
      limit: 10,
      type: txTypeFilter === "ALL" ? undefined : txTypeFilter,
    })
      .then((result) => {
        if (!cancelled) {
          setTransactions(result.items);
          setMeta(result.meta);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setTransactions([]);
          setMeta(null);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setTxLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [walletId, page, txTypeFilter, errorMessage, detailReloadKey]);

  async function handleConfirmArchive() {
    if (!wallet) return;
    setIsArchiving(true);
    try {
      await archiveWalletApi(wallet.id);
      toast.success(`ปิดใช้งานกระเป๋าเงิน "${wallet.name}" แล้ว`);
      setArchiveOpen(false);
      router.push("/wallets");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "ไม่สามารถปิดใช้งานกระเป๋าเงินได้"
      );
    } finally {
      setIsArchiving(false);
    }
  }

  async function handleRestore() {
    if (!wallet) return;
    try {
      await updateWalletApi(wallet.id, { isActive: true });
      toast.success(`เปิดใช้งานกระเป๋าเงิน "${wallet.name}" อีกครั้งแล้ว`);
      refreshDetail();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "ไม่สามารถเปิดใช้งานกระเป๋าเงินได้"
      );
    }
  }

  if (isLoading) {
    return <PageSkeleton />;
  }

  if (errorMessage || !wallet) {
    return (
      <div className="space-y-4">
        <Button asChild variant="ghost" size="sm">
          <Link href="/wallets">
            <ArrowLeft className="mr-2 size-4" />
            กลับไปหน้ารายการกระเป๋าเงิน
          </Link>
        </Button>
        <ErrorState
          message={errorMessage ?? "ไม่พบกระเป๋าเงินที่ต้องการ"}
          onRetry={refreshDetail}
        />
      </div>
    );
  }

  const typeMeta = WALLET_TYPE_MAP[wallet.type];
  const accentColor = wallet.color || typeMeta.defaultColor;
  const { balanceBreakdown } = wallet;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <Button asChild variant="outline" size="icon" className="shrink-0">
            <Link href="/wallets" aria-label="กลับไปหน้ารายการกระเป๋าเงิน">
              <ArrowLeft className="size-4" />
            </Link>
          </Button>
          <div className="flex items-center gap-3">
            <div
              className="flex size-12 shrink-0 items-center justify-center rounded-xl text-white shadow-xs"
              style={{ backgroundColor: accentColor }}
            >
              <FinanceIcon
                name={wallet.icon || typeMeta.defaultIcon}
                className="size-6"
              />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold tracking-tight text-foreground">
                  {wallet.name}
                </h1>
                {wallet.isDefault && (
                  <Badge variant="secondary" className="gap-1">
                    <Star className="size-3 fill-current" />
                    กระเป๋าหลัก
                  </Badge>
                )}
                {!wallet.isActive && (
                  <Badge variant="outline" className="text-muted-foreground">
                    ปิดใช้งานแล้ว
                  </Badge>
                )}
              </div>
              <p className="text-sm text-muted-foreground">
                {typeMeta.label} • {wallet.currency} • {wallet.transactionCount}{" "}
                รายการธุรกรรม
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => setEditOpen(true)}
          >
            <Pencil className="mr-2 size-4" />
            แก้ไข
          </Button>
          {wallet.isActive ? (
            <Button
              type="button"
              variant="destructive"
              onClick={() => setArchiveOpen(true)}
            >
              <Archive className="mr-2 size-4" />
              ปิดใช้งาน
            </Button>
          ) : (
            <Button type="button" onClick={() => void handleRestore()}>
              <RotateCcw className="mr-2 size-4" />
              เปิดใช้งานอีกครั้ง
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Card className="sm:col-span-2 lg:col-span-1">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              ยอดคงเหลือปัจจุบัน
            </CardTitle>
          </CardHeader>
          <CardContent>
            <WalletBalanceDisplay
              amount={balanceBreakdown.balance}
              currency={wallet.currency}
              size="lg"
              tone="auto"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              ยอดตั้งต้น
            </CardTitle>
          </CardHeader>
          <CardContent>
            <WalletBalanceDisplay
              amount={balanceBreakdown.openingBalance}
              currency={wallet.currency}
              size="md"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              รายรับรวม
            </CardTitle>
          </CardHeader>
          <CardContent>
            <WalletBalanceDisplay
              amount={balanceBreakdown.totalIncome}
              currency={wallet.currency}
              size="md"
              tone="income"
              showSign
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              รายจ่ายรวม
            </CardTitle>
          </CardHeader>
          <CardContent>
            <WalletBalanceDisplay
              amount={balanceBreakdown.totalExpense}
              currency={wallet.currency}
              size="md"
              tone="expense"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              โอนเข้า / โอนออก
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-1 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-muted-foreground">เข้า</span>
              <WalletBalanceDisplay
                amount={balanceBreakdown.totalTransferIn}
                currency={wallet.currency}
                size="sm"
                tone="transfer"
              />
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-muted-foreground">ออก</span>
              <WalletBalanceDisplay
                amount={balanceBreakdown.totalTransferOut}
                currency={wallet.currency}
                size="sm"
                tone="default"
              />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle className="text-base font-semibold">
            ประวัติธุรกรรมของกระเป๋าเงิน
          </CardTitle>
          <Select
            value={txTypeFilter}
            onValueChange={(value) => {
              setTxLoading(true);
              setTxTypeFilter(value as "ALL" | "INCOME" | "EXPENSE");
              setPage(1);
            }}
          >
            <SelectTrigger className="w-full sm:w-44" aria-label="กรองตามประเภท">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">ทุกประเภท</SelectItem>
              <SelectItem value="INCOME">รายรับเท่านั้น</SelectItem>
              <SelectItem value="EXPENSE">รายจ่ายเท่านั้น</SelectItem>
            </SelectContent>
          </Select>
        </CardHeader>
        <CardContent>
          {txLoading ? (
            <TableSkeleton rows={4} columns={4} />
          ) : transactions.length === 0 ? (
            <EmptyState
              icon={ReceiptText}
              title="ยังไม่มีรายการธุรกรรม"
              description="เมื่อคุณบันทึกรายรับหรือรายจ่ายในกระเป๋าเงินนี้ รายการจะแสดงที่นี่"
            />
          ) : (
            <div className="space-y-4">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>วันที่</TableHead>
                      <TableHead>รายการ</TableHead>
                      <TableHead>หมวดหมู่</TableHead>
                      <TableHead className="text-right">จำนวนเงิน</TableHead>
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
                          <TableCell className="font-medium">
                            <div className="flex items-center gap-2">
                              {isIncome ? (
                                <ArrowDownLeft
                                  className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                                  aria-label="รายรับ"
                                />
                              ) : (
                                <ArrowUpRight
                                  className="size-4 shrink-0 text-destructive"
                                  aria-label="รายจ่าย"
                                />
                              )}
                              <span>
                                {tx.description ||
                                  (isIncome ? "รายรับ" : "รายจ่าย")}
                              </span>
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
                          <TableCell className="text-right whitespace-nowrap">
                            <WalletBalanceDisplay
                              amount={isIncome ? tx.amount : `-${tx.amount}`}
                              currency={wallet.currency}
                              size="sm"
                              tone={isIncome ? "income" : "expense"}
                              showSign
                            />
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>

              {meta && meta.totalPages > 1 && (
                <div className="flex items-center justify-between pt-2 text-sm text-muted-foreground">
                  <span>
                    หน้า {meta.page} จาก {meta.totalPages} (ทั้งหมด {meta.total}{" "}
                    รายการ)
                  </span>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={page <= 1}
                      onClick={() => {
                        setTxLoading(true);
                        setPage((p) => Math.max(1, p - 1));
                      }}
                    >
                      ก่อนหน้า
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={page >= meta.totalPages}
                      onClick={() => {
                        setTxLoading(true);
                        setPage((p) => p + 1);
                      }}
                    >
                      ถัดไป
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      <WalletFormDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        wallet={wallet}
        onSaved={refreshDetail}
      />

      <ConfirmationDialog
        open={archiveOpen}
        onOpenChange={setArchiveOpen}
        title="ยืนยันการปิดใช้งานกระเป๋าเงิน"
        description={`คุณต้องการปิดใช้งานกระเป๋าเงิน "${wallet.name}" ใช่หรือไม่? ประวัติธุรกรรมทั้งหมดจะยังคงถูกเก็บรักษาไว้`}
        confirmLabel="ปิดใช้งาน"
        variant="destructive"
        isLoading={isArchiving}
        onConfirm={handleConfirmArchive}
      />
    </div>
  );
}
