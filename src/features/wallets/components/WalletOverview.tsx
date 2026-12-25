"use client";

import * as React from "react";
import { Plus, Search, Wallet } from "lucide-react";
import { toast } from "sonner";
import { ConfirmationDialog } from "@/components/shared/confirmation-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { StatCardsSkeleton } from "@/components/shared/loading-skeleton";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  archiveWalletApi,
  fetchWallets,
  updateWalletApi,
} from "@/features/wallets/api";
import { WalletBalanceDisplay } from "@/features/wallets/components/WalletBalanceDisplay";
import { WalletCard } from "@/features/wallets/components/WalletCard";
import { WalletFormDialog } from "@/features/wallets/components/WalletFormDialog";
import { formatMoneyString, sumDecimals } from "@/lib/decimal";
import type { WalletDto } from "@/server/services/wallet.service";

export function WalletOverview() {
  const [wallets, setWallets] = React.useState<WalletDto[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [includeInactive, setIncludeInactive] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState("");

  const [formOpen, setFormOpen] = React.useState(false);
  const [editingWallet, setEditingWallet] = React.useState<WalletDto | null>(
    null
  );
  const [archivingWallet, setArchivingWallet] =
    React.useState<WalletDto | null>(null);
  const [isArchiving, setIsArchiving] = React.useState(false);

  const [reloadKey, setReloadKey] = React.useState(0);

  const refreshWallets = React.useCallback(() => {
    setIsLoading(true);
    setErrorMessage(null);
    setReloadKey((k) => k + 1);
  }, []);

  React.useEffect(() => {
    let cancelled = false;
    fetchWallets({ includeInactive })
      .then((data) => {
        if (!cancelled) {
          setWallets(data);
          setErrorMessage(null);
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : "ไม่สามารถโหลดรายการกระเป๋าเงินได้"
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
  }, [includeInactive, reloadKey]);

  const filteredWallets = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return wallets;
    return wallets.filter((w) => w.name.toLowerCase().includes(q));
  }, [wallets, searchQuery]);

  const activeWallets = React.useMemo(
    () => wallets.filter((w) => w.isActive),
    [wallets]
  );

  const totalsByCurrency = React.useMemo(() => {
    const groups = new Map<string, string[]>();
    for (const wallet of activeWallets) {
      const list = groups.get(wallet.currency) ?? [];
      list.push(wallet.balance);
      groups.set(wallet.currency, list);
    }
    return Array.from(groups.entries()).map(([currency, amounts]) => ({
      currency,
      total: formatMoneyString(sumDecimals(amounts)),
    }));
  }, [activeWallets]);

  function handleCreateClick() {
    setEditingWallet(null);
    setFormOpen(true);
  }

  function handleEditClick(wallet: WalletDto) {
    setEditingWallet(wallet);
    setFormOpen(true);
  }

  async function handleConfirmArchive() {
    if (!archivingWallet) return;
    setIsArchiving(true);
    try {
      await archiveWalletApi(archivingWallet.id);
      toast.success(`ปิดใช้งานกระเป๋าเงิน "${archivingWallet.name}" แล้ว`);
      setArchivingWallet(null);
      refreshWallets();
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

  async function handleRestoreWallet(wallet: WalletDto) {
    try {
      await updateWalletApi(wallet.id, { isActive: true });
      toast.success(`เปิดใช้งานกระเป๋าเงิน "${wallet.name}" อีกครั้งแล้ว`);
      refreshWallets();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "ไม่สามารถเปิดใช้งานกระเป๋าเงินได้"
      );
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="กระเป๋าเงิน"
        description="จัดการเงินสด บัญชีธนาคาร อีวอลเล็ต และบัตรเครดิตของคุณ"
        actions={
          <Button type="button" onClick={handleCreateClick}>
            <Plus className="mr-2 size-4" aria-hidden="true" />
            เพิ่มกระเป๋าเงิน
          </Button>
        }
      />

      {!isLoading && !errorMessage && activeWallets.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {totalsByCurrency.map((item) => (
            <Card key={item.currency}>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  ยอดรวมทั้งหมด ({item.currency})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <WalletBalanceDisplay
                  amount={item.total}
                  currency={item.currency}
                  size="xl"
                  tone="auto"
                />
                <p className="mt-1 text-xs text-muted-foreground">
                  คำนวณจากกระเป๋าเงินที่เปิดใช้งานอยู่ทั้งหมด
                </p>
              </CardContent>
            </Card>
          ))}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                จำนวนกระเป๋าเงินที่ใช้งานอยู่
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold tabular-nums text-foreground">
                {activeWallets.length}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {wallets.length > activeWallets.length
                  ? `ปิดใช้งานแล้ว ${wallets.length - activeWallets.length} กระเป๋า`
                  : "เปิดใช้งานครบทุกกระเป๋า"}
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ค้นหาชื่อกระเป๋าเงิน..."
            className="pl-9"
            aria-label="ค้นหาชื่อกระเป๋าเงิน"
          />
        </div>

        <div className="flex items-center space-x-2">
          <Checkbox
            id="show-archived-wallets"
            checked={includeInactive}
            onCheckedChange={(checked) => {
              setIsLoading(true);
              setIncludeInactive(checked === true);
            }}
          />
          <Label
            htmlFor="show-archived-wallets"
            className="cursor-pointer text-sm font-normal text-muted-foreground"
          >
            แสดงกระเป๋าเงินที่ปิดใช้งานแล้ว
          </Label>
        </div>
      </div>

      {isLoading ? (
        <StatCardsSkeleton count={3} />
      ) : errorMessage ? (
        <ErrorState message={errorMessage} onRetry={refreshWallets} />
      ) : filteredWallets.length === 0 ? (
        <EmptyState
          icon={Wallet}
          title={
            wallets.length === 0
              ? "ยังไม่มีกระเป๋าเงิน"
              : "ไม่พบกระเป๋าเงินที่ตรงกับการค้นหา"
          }
          description={
            wallets.length === 0
              ? "เริ่มต้นสร้างกระเป๋าเงินแรกของคุณเพื่อบันทึกรายรับ รายจ่าย และติดตามยอดคงเหลือ"
              : "ลองเปลี่ยนคำค้นหาหรือเปิดแสดงกระเป๋าเงินที่ปิดใช้งานแล้ว"
          }
          actionLabel={wallets.length === 0 ? "สร้างกระเป๋าเงินแรก" : undefined}
          onAction={wallets.length === 0 ? handleCreateClick : undefined}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredWallets.map((wallet) => (
            <WalletCard
              key={wallet.id}
              wallet={wallet}
              onEdit={handleEditClick}
              onArchive={(w) => setArchivingWallet(w)}
              onRestore={handleRestoreWallet}
            />
          ))}
        </div>
      )}

      <WalletFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        wallet={editingWallet}
        onSaved={refreshWallets}
      />

      <ConfirmationDialog
        open={Boolean(archivingWallet)}
        onOpenChange={(open) => {
          if (!open) setArchivingWallet(null);
        }}
        title="ยืนยันการปิดใช้งานกระเป๋าเงิน"
        description={
          archivingWallet
            ? `คุณต้องการปิดใช้งานกระเป๋าเงิน "${archivingWallet.name}" ใช่หรือไม่? ประวัติธุรกรรมทั้งหมดจะยังคงถูกเก็บรักษาไว้ และสามารถเปิดใช้งานอีกครั้งได้ภายหลัง`
            : ""
        }
        confirmLabel="ปิดใช้งาน"
        variant="destructive"
        isLoading={isArchiving}
        onConfirm={handleConfirmArchive}
      />
    </div>
  );
}
