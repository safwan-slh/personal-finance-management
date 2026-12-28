"use client";

import Link from "next/link";
import { ArrowRight, Wallet } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { FinanceIcon } from "@/components/shared/finance-icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { WALLET_TYPE_MAP } from "@/constants/finance";
import { compareDecimal, formatCurrency, ZERO } from "@/lib/decimal";
import type { DashboardWalletSummaryItem } from "@/server/services/dashboard.service";

interface WalletOverviewWidgetProps {
  wallets: DashboardWalletSummaryItem[];
  totalBalance: string;
  currency: string;
}

export function WalletOverviewWidget({
  wallets,
  totalBalance,
  currency,
}: WalletOverviewWidgetProps) {
  return (
    <Card className="flex flex-col">
      <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0">
        <div>
          <CardTitle>ภาพรวมกระเป๋าเงิน</CardTitle>
          <CardDescription>
            ยอดรวม{" "}
            <span className="font-medium text-foreground tabular-nums">
              {formatCurrency(totalBalance, currency)}
            </span>
          </CardDescription>
        </div>
        <Button asChild variant="ghost" size="sm" className="shrink-0 text-xs">
          <Link href="/wallets">
            จัดการ
            <ArrowRight className="ml-1 size-3.5" aria-hidden="true" />
          </Link>
        </Button>
      </CardHeader>
      <CardContent className="flex-1">
        {wallets.length === 0 ? (
          <EmptyState
            icon={Wallet}
            title="ยังไม่มีกระเป๋าเงิน"
            description="สร้างกระเป๋าเงินสด บัญชีธนาคาร หรืออีวอลเล็ตเพื่อเริ่มติดตามยอดคงเหลือ"
            actionLabel="สร้างกระเป๋าเงิน"
            actionHref="/wallets"
          />
        ) : (
          <ul className="space-y-2.5" aria-label="รายการกระเป๋าเงิน">
            {wallets.map((wallet) => {
              const typeMeta = WALLET_TYPE_MAP[wallet.type];
              const isNegative = compareDecimal(wallet.balance, ZERO) < 0;

              return (
                <li key={wallet.id}>
                  <Link
                    href={`/wallets/${wallet.id}`}
                    className="flex items-center justify-between gap-3 rounded-lg border border-border bg-background p-3 transition-colors hover:bg-accent"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground">
                        <FinanceIcon
                          name={wallet.icon ?? typeMeta.defaultIcon}
                          className="size-4"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p className="truncate text-sm font-medium text-foreground">
                            {wallet.name}
                          </p>
                          {wallet.isDefault ? (
                            <Badge
                              variant="secondary"
                              className="h-4 px-1.5 text-[10px] font-normal"
                            >
                              หลัก
                            </Badge>
                          ) : null}
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {typeMeta.label}
                        </p>
                      </div>
                    </div>

                    <p
                      className={`shrink-0 text-sm font-semibold tabular-nums ${
                        isNegative ? "text-destructive" : "text-foreground"
                      }`}
                    >
                      {formatCurrency(wallet.balance, wallet.currency)}
                    </p>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
