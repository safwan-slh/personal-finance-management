"use client";

import * as React from "react";
import { ArrowLeftRight, Plus } from "lucide-react";
import { toast } from "sonner";
import { ConfirmationDialog } from "@/components/shared/confirmation-dialog";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { fetchCategories } from "@/features/categories/api";
import {
  deleteTransactionApi,
  fetchTransactions,
} from "@/features/transactions/api";
import {
  DEFAULT_TRANSACTION_FILTERS,
  TransactionFiltersBar,
  type TransactionFilterState,
} from "@/features/transactions/components/TransactionFiltersBar";
import { TransactionFormDialog } from "@/features/transactions/components/TransactionFormDialog";
import { TransactionListSection } from "@/features/transactions/components/TransactionListSection";
import { TransferFormDialog } from "@/features/transactions/components/TransferFormDialog";
import {
  DEFAULT_TRANSFER_FILTERS,
  TransferHistorySection,
  type TransferFilterState,
} from "@/features/transactions/components/TransferHistorySection";
import { deleteTransferApi, fetchTransfers } from "@/features/transfers/api";
import { fetchWallets } from "@/features/wallets/api";
import type { PaginationMeta } from "@/lib/api-response";
import type { CategoryDto } from "@/server/services/category.service";
import type { TransactionDto } from "@/server/services/transaction.service";
import type { TransferDto } from "@/server/services/transfer.service";
import type { WalletDto } from "@/server/services/wallet.service";

export function TransactionsWorkspace() {
  const [activeTab, setActiveTab] = React.useState<"transactions" | "transfers">(
    "transactions"
  );

  // Reference data
  const [wallets, setWallets] = React.useState<WalletDto[]>([]);
  const [categories, setCategories] = React.useState<CategoryDto[]>([]);
  const [refReloadKey, setRefReloadKey] = React.useState(0);

  // Transactions state
  const [txFilters, setTxFilters] = React.useState<TransactionFilterState>(
    DEFAULT_TRANSACTION_FILTERS
  );
  const [txPage, setTxPage] = React.useState(1);
  const [transactions, setTransactions] = React.useState<TransactionDto[]>([]);
  const [txMeta, setTxMeta] = React.useState<PaginationMeta | null>(null);
  const [txLoading, setTxLoading] = React.useState(true);
  const [txError, setTxError] = React.useState<string | null>(null);
  const [txReloadKey, setTxReloadKey] = React.useState(0);

  // Transfers state
  const [transferFilters, setTransferFilters] =
    React.useState<TransferFilterState>(DEFAULT_TRANSFER_FILTERS);
  const [transferPage, setTransferPage] = React.useState(1);
  const [transfers, setTransfers] = React.useState<TransferDto[]>([]);
  const [transferMeta, setTransferMeta] =
    React.useState<PaginationMeta | null>(null);
  const [transferLoading, setTransferLoading] = React.useState(true);
  const [transferError, setTransferError] = React.useState<string | null>(null);
  const [transferReloadKey, setTransferReloadKey] = React.useState(0);

  // Dialogs state
  const [txDialogOpen, setTxDialogOpen] = React.useState(false);
  const [editingTransaction, setEditingTransaction] =
    React.useState<TransactionDto | null>(null);
  const [deletingTransaction, setDeletingTransaction] =
    React.useState<TransactionDto | null>(null);
  const [isDeletingTx, setIsDeletingTx] = React.useState(false);

  const [transferDialogOpen, setTransferDialogOpen] = React.useState(false);
  const [deletingTransfer, setDeletingTransfer] =
    React.useState<TransferDto | null>(null);
  const [isDeletingTransfer, setIsDeletingTransfer] = React.useState(false);

  // Load wallets & categories
  React.useEffect(() => {
    let cancelled = false;
    Promise.all([fetchWallets({ includeInactive: false }), fetchCategories()])
      .then(([walletList, categoryList]) => {
        if (!cancelled) {
          setWallets(walletList);
          setCategories(categoryList);
        }
      })
      .catch(() => {
        // Handled cleanly in empty selectors if fetch fails
      });
    return () => {
      cancelled = true;
    };
  }, [refReloadKey]);

  // Load transactions
  React.useEffect(() => {
    let cancelled = false;
    const [sortBy, sortOrder] = txFilters.sort.split(":") as [
      "transactionDate" | "amount",
      "asc" | "desc",
    ];

    const timer = window.setTimeout(() => {
      setTxLoading(true);
      fetchTransactions({
        page: txPage,
        limit: 20,
        type: txFilters.type === "ALL" ? undefined : txFilters.type,
        walletId:
          txFilters.walletId === "ALL" ? undefined : txFilters.walletId,
        categoryId:
          txFilters.categoryId === "ALL" ? undefined : txFilters.categoryId,
        startDate: txFilters.startDate || undefined,
        endDate: txFilters.endDate || undefined,
        search: txFilters.search.trim() || undefined,
        sortBy,
        sortOrder,
      })
        .then((res) => {
          if (!cancelled) {
            setTransactions(res.items);
            setTxMeta(res.meta);
            setTxError(null);
          }
        })
        .catch((error: unknown) => {
          if (!cancelled) {
            setTxError(
              error instanceof Error
                ? error.message
                : "ไม่สามารถโหลดรายการธุรกรรมได้"
            );
          }
        })
        .finally(() => {
          if (!cancelled) {
            setTxLoading(false);
          }
        });
    }, txFilters.search ? 250 : 0);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [txFilters, txPage, txReloadKey]);

  // Load transfers
  React.useEffect(() => {
    let cancelled = false;

    const timer = window.setTimeout(() => {
      setTransferLoading(true);
      fetchTransfers({
        page: transferPage,
        limit: 20,
        walletId:
          transferFilters.walletId === "ALL"
            ? undefined
            : transferFilters.walletId,
        startDate: transferFilters.startDate || undefined,
        endDate: transferFilters.endDate || undefined,
        search: transferFilters.search.trim() || undefined,
      })
        .then((res) => {
          if (!cancelled) {
            setTransfers(res.items);
            setTransferMeta(res.meta);
            setTransferError(null);
          }
        })
        .catch((error: unknown) => {
          if (!cancelled) {
            setTransferError(
              error instanceof Error
                ? error.message
                : "ไม่สามารถโหลดประวัติการโอนเงินได้"
            );
          }
        })
        .finally(() => {
          if (!cancelled) {
            setTransferLoading(false);
          }
        });
    }, transferFilters.search ? 250 : 0);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [transferFilters, transferPage, transferReloadKey]);

  const hasActiveTxFilters =
    txFilters.search !== "" ||
    txFilters.type !== "ALL" ||
    txFilters.walletId !== "ALL" ||
    txFilters.categoryId !== "ALL" ||
    txFilters.startDate !== "" ||
    txFilters.endDate !== "";

  function handleTransactionSaved() {
    setTxReloadKey((k) => k + 1);
    setRefReloadKey((k) => k + 1);
  }

  function handleTransferSaved() {
    setTransferReloadKey((k) => k + 1);
    setRefReloadKey((k) => k + 1);
    setActiveTab("transfers");
  }

  async function handleConfirmDeleteTransaction() {
    if (!deletingTransaction) return;
    setIsDeletingTx(true);
    try {
      await deleteTransactionApi(deletingTransaction.id);
      toast.success("ลบรายการธุรกรรมเรียบร้อยแล้ว");
      setDeletingTransaction(null);
      setTxReloadKey((k) => k + 1);
      setRefReloadKey((k) => k + 1);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "ไม่สามารถลบรายการธุรกรรมได้"
      );
    } finally {
      setIsDeletingTx(false);
    }
  }

  async function handleConfirmDeleteTransfer() {
    if (!deletingTransfer) return;
    setIsDeletingTransfer(true);
    try {
      await deleteTransferApi(deletingTransfer.id);
      toast.success("ยกเลิกรายการโอนเงินและคืนยอดกระเป๋าเงินเรียบร้อยแล้ว");
      setDeletingTransfer(null);
      setTransferReloadKey((k) => k + 1);
      setRefReloadKey((k) => k + 1);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "ไม่สามารถยกเลิกรายการโอนเงินได้"
      );
    } finally {
      setIsDeletingTransfer(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="รายการธุรกรรม"
        description="บันทึกรายรับ รายจ่าย และโอนเงินระหว่างกระเป๋าเงินของคุณ"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setTransferDialogOpen(true)}
            >
              <ArrowLeftRight className="mr-2 size-4" />
              โอนเงิน
            </Button>
            <Button
              type="button"
              onClick={() => {
                setEditingTransaction(null);
                setTxDialogOpen(true);
              }}
            >
              <Plus className="mr-2 size-4" />
              เพิ่มรายการ
            </Button>
          </div>
        }
      />

      <Tabs
        value={activeTab}
        onValueChange={(value) =>
          setActiveTab(value as "transactions" | "transfers")
        }
        className="space-y-4"
      >
        <TabsList>
          <TabsTrigger value="transactions">รายรับ / รายจ่าย</TabsTrigger>
          <TabsTrigger value="transfers">ประวัติการโอนเงิน</TabsTrigger>
        </TabsList>

        <TabsContent value="transactions" className="space-y-4">
          <TransactionFiltersBar
            filters={txFilters}
            wallets={wallets}
            categories={categories}
            onChange={(next) => {
              setTxFilters(next);
              setTxPage(1);
            }}
            onReset={() => {
              setTxFilters(DEFAULT_TRANSACTION_FILTERS);
              setTxPage(1);
            }}
          />

          <TransactionListSection
            transactions={transactions}
            meta={txMeta}
            isLoading={txLoading}
            errorMessage={txError}
            page={txPage}
            hasActiveFilters={hasActiveTxFilters}
            onPageChange={setTxPage}
            onRetry={() => setTxReloadKey((k) => k + 1)}
            onAddClick={() => {
              setEditingTransaction(null);
              setTxDialogOpen(true);
            }}
            onEditClick={(tx) => {
              setEditingTransaction(tx);
              setTxDialogOpen(true);
            }}
            onDeleteClick={setDeletingTransaction}
          />
        </TabsContent>

        <TabsContent value="transfers" className="space-y-4">
          <TransferHistorySection
            transfers={transfers}
            wallets={wallets}
            filters={transferFilters}
            meta={transferMeta}
            isLoading={transferLoading}
            errorMessage={transferError}
            page={transferPage}
            onFiltersChange={(next) => {
              setTransferFilters(next);
              setTransferPage(1);
            }}
            onResetFilters={() => {
              setTransferFilters(DEFAULT_TRANSFER_FILTERS);
              setTransferPage(1);
            }}
            onPageChange={setTransferPage}
            onRetry={() => setTransferReloadKey((k) => k + 1)}
            onTransferClick={() => setTransferDialogOpen(true)}
            onDeleteClick={setDeletingTransfer}
          />
        </TabsContent>
      </Tabs>

      <TransactionFormDialog
        open={txDialogOpen}
        onOpenChange={(open) => {
          setTxDialogOpen(open);
          if (!open) setEditingTransaction(null);
        }}
        transaction={editingTransaction}
        wallets={wallets}
        categories={categories}
        onSaved={handleTransactionSaved}
      />

      <TransferFormDialog
        open={transferDialogOpen}
        onOpenChange={setTransferDialogOpen}
        wallets={wallets}
        onSaved={handleTransferSaved}
      />

      <ConfirmationDialog
        open={Boolean(deletingTransaction)}
        onOpenChange={(open) => {
          if (!open) setDeletingTransaction(null);
        }}
        title="ยืนยันการลบรายการธุรกรรม"
        description={
          deletingTransaction
            ? `คุณต้องการลบรายการ "${deletingTransaction.description || (deletingTransaction.type === "INCOME" ? "รายรับ" : "รายจ่าย")}" ใช่หรือไม่? ยอดคงเหลือของกระเป๋าเงินจะถูกปรับคืนโดยอัตโนมัติ`
            : ""
        }
        confirmLabel="ลบรายการ"
        variant="destructive"
        isLoading={isDeletingTx}
        onConfirm={handleConfirmDeleteTransaction}
      />

      <ConfirmationDialog
        open={Boolean(deletingTransfer)}
        onOpenChange={(open) => {
          if (!open) setDeletingTransfer(null);
        }}
        title="ยืนยันการยกเลิกรายการโอนเงิน"
        description={
          deletingTransfer
            ? `คุณต้องการยกเลิกรายการโอนเงินจาก "${deletingTransfer.fromWallet.name}" ไปยัง "${deletingTransfer.toWallet.name}" ใช่หรือไม่? ยอดคงเหลือของทั้งสองกระเป๋าเงินจะถูกคืนค่าโดยอัตโนมัติ`
            : ""
        }
        confirmLabel="ยกเลิกการโอน"
        variant="destructive"
        isLoading={isDeletingTransfer}
        onConfirm={handleConfirmDeleteTransfer}
      />
    </div>
  );
}
