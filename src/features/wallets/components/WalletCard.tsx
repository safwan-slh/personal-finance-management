"use client";

import Link from "next/link";
import {
  Archive,
  ArrowUpRight,
  MoreVertical,
  Pencil,
  RotateCcw,
  Star,
} from "lucide-react";
import { FinanceIcon } from "@/components/shared/finance-icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { WALLET_TYPE_MAP } from "@/constants/finance";
import { WalletBalanceDisplay } from "@/features/wallets/components/WalletBalanceDisplay";
import { cn } from "@/lib/utils";
import type { WalletDto } from "@/server/services/wallet.service";

export interface WalletCardProps {
  wallet: WalletDto;
  onEdit: (wallet: WalletDto) => void;
  onArchive: (wallet: WalletDto) => void;
  onRestore?: (wallet: WalletDto) => void;
}

export function WalletCard({
  wallet,
  onEdit,
  onArchive,
  onRestore,
}: WalletCardProps) {
  const typeMeta = WALLET_TYPE_MAP[wallet.type];
  const accentColor = wallet.color || typeMeta.defaultColor;

  return (
    <Card
      className={cn(
        "group relative flex flex-col justify-between transition-shadow hover:shadow-md",
        !wallet.isActive && "opacity-75"
      )}
    >
      <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0 pb-3">
        <div className="flex min-w-0 items-center gap-3">
          <div
            className="flex size-10 shrink-0 items-center justify-center rounded-lg text-white shadow-xs"
            style={{ backgroundColor: accentColor }}
          >
            <FinanceIcon
              name={wallet.icon || typeMeta.defaultIcon}
              className="size-5"
            />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <Link
                href={`/wallets/${wallet.id}`}
                className="truncate text-base font-semibold text-foreground hover:text-primary hover:underline"
              >
                {wallet.name}
              </Link>
            </div>
            <p className="text-xs text-muted-foreground">{typeMeta.label}</p>
          </div>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={`ตัวเลือกสำหรับ ${wallet.name}`}
            >
              <MoreVertical className="size-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem asChild>
              <Link href={`/wallets/${wallet.id}`}>
                <ArrowUpRight className="mr-2 size-4" />
                ดูรายละเอียด
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onEdit(wallet)}>
              <Pencil className="mr-2 size-4" />
              แก้ไขกระเป๋าเงิน
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            {wallet.isActive ? (
              <DropdownMenuItem
                className="text-destructive focus:text-destructive"
                onClick={() => onArchive(wallet)}
              >
                <Archive className="mr-2 size-4" />
                ปิดใช้งานกระเป๋าเงิน
              </DropdownMenuItem>
            ) : (
              onRestore && (
                <DropdownMenuItem onClick={() => onRestore(wallet)}>
                  <RotateCcw className="mr-2 size-4" />
                  เปิดใช้งานอีกครั้ง
                </DropdownMenuItem>
              )
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </CardHeader>

      <CardContent className="pb-3">
        <p className="text-xs text-muted-foreground">ยอดคงเหลือปัจจุบัน</p>
        <div className="mt-1">
          <WalletBalanceDisplay
            amount={wallet.balance}
            currency={wallet.currency}
            size="lg"
            tone="auto"
          />
        </div>
      </CardContent>

      <CardFooter className="flex items-center justify-between gap-2 border-t border-border/60 pt-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {wallet.isDefault && (
            <Badge variant="secondary" className="gap-1 text-xs">
              <Star className="size-3 fill-current" aria-hidden="true" />
              กระเป๋าหลัก
            </Badge>
          )}
          {!wallet.isActive && (
            <Badge variant="outline" className="text-xs text-muted-foreground">
              ปิดใช้งานแล้ว
            </Badge>
          )}
          <Badge variant="outline" className="text-xs">
            {wallet.currency}
          </Badge>
        </div>
        <Button asChild variant="ghost" size="sm" className="h-7 px-2 text-xs">
          <Link href={`/wallets/${wallet.id}`}>
            รายละเอียด
            <ArrowUpRight className="ml-1 size-3.5" aria-hidden="true" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
